import {
  Args,
  IO,
  Input,
  Nsp,
  Socket,
  SocketService,
  SocketSession,
} from "@tsed/socketio";
import * as SocketIO from "socket.io";
import { ServerEvent, ClientEvent } from "../models/events";
import {
  PayloadMessage,
  PayloadIceCandidate,
  PayloadSendOffer,
  PayloadSendAnswer,
} from "../models/payloads";
import { ContextFactory } from "../../../config/context_factory";
import { Room } from "../models/room";
import { UserStream } from "../models/user_stream";

@SocketService("/stream")
export class StreamSocketService {
  @Nsp nsp: SocketIO.Namespace;
  private streams: Map<string, Room> = new Map<string, Room>();

  constructor(@IO private io: SocketIO.Server) {}

  /**
   * Triggered the namespace is created
   */
  $onNamespaceInit(nsp: SocketIO.Namespace) {}

  /**
   * Triggered when a new client connects to the Namespace.
   */
  async $onConnection(
    @Socket socket: SocketIO.Socket,
    @SocketSession session: SocketSession
  ) {
    if (!socket.handshake.auth) {
      socket.disconnect();
      return;
    }

    const context = await ContextFactory.createFromToken(
      socket.handshake.auth.token
    );
    if (!context) {
      socket.disconnect();
      return;
    }

    session.set("user", <UserStream>{
      userId: socket.handshake.auth.id,
      socketId: socket.id,
      token: socket.handshake.auth.token,
    });
    socket.join(socket.handshake.auth.id);
  }

  /**
   * Triggered when a client disconnects from the Namespace.
   */
  async $onDisconnect(
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ) {
    await this.leaveRoom(session, socket);
  }

  /**
   * This event joins a user to a streaming session. if the streaming session does not exist, it
   * creates a new one. If the streaming session already exists, it adds the user to the session and
   * request streamer create a new offer, also notify all users in room.
   * @param {string} streamingId - A string representing the ID of the streaming session.
   * @param {Socket} socket - The `socket` parameter is a reference to the socket object that
   * represents the client's connection to the server. It allows you to send and receive messages to
   * and from the client.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and represents
   * the session associated with the current socket connection. It is used to store and retrieve
   * user-specific data during the socket session.
   */
  @Input(ClientEvent.JOIN_STREAM)
  joinStream(
    @Args(0) streamingId: string,
    @Socket socket: Socket,
    @SocketSession session: SocketSession
  ): any {
    const user: UserStream = session.get("user");
    if (user.streamingId === streamingId) return;

    const stream = this.streams.get(streamingId);
    if (stream) {
      stream.users?.push(user);

      socket
        .to(stream.offerSocketId)
        .emit(ServerEvent.CREATE_OFFER, { targetSocketId: socket.id });
    } else {
      this.streams.set(streamingId, { users: [user] });
    }
    user.streamingId = streamingId;
    socket.join(streamingId);
    this.nsp
      .to(streamingId)
      .emit(ServerEvent.USERS, this.getUsersInStream(streamingId));
    this.showStreams(streamingId);
  }

  /**
   * The `leave` function is responsible for handling the logic when
   * a user leaves a streaming room, if streamer dissconnect close the stream
   * to all sockets connected to stream.
   * @param {SocketSession} session - The session parameter is of type SocketSession, which represents
   * the session of the socket connection. It likely contains information about the user or client
   * associated with the socket.
   * @param {Socket} socket - The `socket` parameter is a reference to the socket object that
   * represents the connection between the client and the server. It allows you to send and receive
   * data over the socket connection.
   */
  @Input(ClientEvent.LEAVE_STREAM)
  async leaveStream(
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ): Promise<void> {
    await this.leaveRoom(session, socket);
  }

  /**
   * The startStream function create a new stream and notify to all sockets connected to server that a new stream is available.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and represents
   * the session object associated with the current socket connection. It is used to store and retrieve
   * data specific to the user's session.
   * @param {Socket} socket - The `socket` parameter is a reference to the socket object that
   * represents the connection between the server and the client. It allows bidirectional communication
   * between the server and the client.
   */
  @Input(ClientEvent.START_STREAM)
  async startStream(
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ): Promise<void> {
    const user: UserStream = session.get("user");
    const stream = this.streams.get(user.streamingId);
    if (!stream) return;
    stream.offerUserId = user.userId;
    stream.offerSocketId = socket.id;
    this.nsp.emit(ServerEvent.STREAMS, this.getAllStreamsIds());
  }

  /**
   * The `sendOffer` function sends an offer to a target socket using the payload data and emits a
   * server event.
   * @param {PayloadSendOffer} payload - The `payload` parameter is of type `PayloadSendOffer` and
   * contains the data needed to send an offer. It includes the `targetSocketId` which is the ID of the
   * socket to which the offer should be sent, and the `offer` itself.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and represents
   * the session object associated with the current socket connection. It is used to store and retrieve
   * data specific to the user's session.
   * @param {Socket} socket - The `socket` parameter is a reference to the current socket connection.
   * It allows you to interact with the client connected to the server through that socket.
   */
  @Input(ClientEvent.SEND_OFFER)
  async sendOffer(
    @Args(0) payload: PayloadSendOffer,
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ): Promise<void> {
    const user: UserStream = session.get("user");
    const stream = this.streams.get(user.streamingId);
    if (!stream) return;
    const { targetSocketId, offer } = payload;
    socket.to(targetSocketId).emit(ServerEvent.OFFER, offer);
  }

  /**
   * The `sendAnswer` function sends an answer payload to a specific user's socket who is streaming
   * session.
   * @param {PayloadSendAnswer} payload - The `payload` parameter is of type `PayloadSendAnswer` and
   * contains the data needed to send an answer. It is an argument passed to the `sendAnswer` function.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and represents
   * the session object associated with the current socket connection. It is used to store and retrieve
   * data specific to the user's session.
   * @param {Socket} socket - The `socket` parameter is a reference to the socket object that
   * represents the connection between the server and the client. It allows you to send and receive
   * data over the socket connection.
   * @returns a Promise that resolves to void.
   */
  @Input(ClientEvent.SEND_ANSWER)
  async sendAnswer(
    @Args(0) payload: PayloadSendAnswer,
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ): Promise<void> {
    const user: UserStream = session.get("user");
    const stream = this.streams.get(user.streamingId);
    if (!stream) return;
    socket.to(stream.offerUserId).emit(ServerEvent.ANSWER, payload);
  }
  /**
   * This  function handles the exchange of ICE candidates between the offer and answer sides
   * of a WebRTC connection.
   * @param {PayloadIceCandidate} payload - The `payload` parameter is of type `PayloadIceCandidate`.
   * It contains the information about the ICE candidate that needs to be sent.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and represents
   * the session object associated with the current socket connection. It is used to store and retrieve
   * data specific to the user's session.
   * @param {Socket} socket - The `socket` parameter is a reference to the current socket connection.
   * It is used to send and receive messages between the server and the client.
   * @returns A Promise that resolves to void.
   */
  @Input(ClientEvent.SEND_ICE_CANDIDATE)
  async sendIceCandidate(
    @Args(0) payload: PayloadIceCandidate,
    @SocketSession session: SocketSession,
    @Socket socket: Socket
  ): Promise<void> {
    const user: UserStream = session.get("user");
    if (!this.streams.has(user.streamingId)) return;
    const { targetSocketId } = payload;

    const stream = this.streams.get(user.streamingId);

    if (socket.id === stream.offerSocketId) {
      // Is from offer
      this.nsp.to(targetSocketId).emit(ServerEvent.ICE_CANDIDATE, payload);
    } else {
      // Is from answer
      socket.to(stream.offerSocketId).emit(ServerEvent.ICE_CANDIDATE, payload);
    }
  }

  /**
   * This function sends a message to a specific user's streaming session.
   * @param {PayloadMessage} payload - The payload parameter is of type PayloadMessage. It represents
   * the message that needs to be sent to the server.
   * @param {SocketSession} session - The `session` parameter is of type `SocketSession` and is used to
   * access the session data of the connected socket. It is used to retrieve the `user` object from the
   * session.
   */
  @Input(ClientEvent.SEND_MESSAGE)
  async sendMessage(
    @Args(0) payload: PayloadMessage,
    @SocketSession session: SocketSession
  ): Promise<void> {
    const user: UserStream = session.get("user");
    this.nsp.to(user.streamingId).emit(ServerEvent.MESSAGE, {
      ...payload,
      userId: user.userId,
      // username: user.username,
    });
  }

  async leaveRoom(session: SocketSession, socket: Socket): Promise<void> {
    const user: UserStream = session.get("user");
    const streamingId = user.streamingId;

    if (!streamingId || !this.streams.has(streamingId)) {
      return;
    }

    const signaling = this.streams.get(streamingId);
    const isStreamer = signaling.offerUserId === user.userId;
    if (isStreamer) {
      this.leaveRoomStreamer(streamingId);
    } else {
      this.leaveRoomViewer(signaling, streamingId, user);
    }
    await socket.leave(streamingId);
    user.streamingId = undefined;
    this.showStreams(streamingId);
  }

  leaveRoomStreamer(streamingId: string) {
    this.nsp.to(streamingId).emit(ServerEvent.STREAM_CLOSED, streamingId);
    this.nsp.in(streamingId).disconnectSockets(true);
    this.streams.delete(streamingId);
    this.nsp.emit(ServerEvent.STREAMS, this.getAllStreamsIds());
  }

  leaveRoomViewer(signaling: Room, streamingId: string, user: UserStream) {
    signaling.users = signaling.users?.filter((u) => u.userId !== user.userId);
    this.nsp
      .to(streamingId)
      .emit(ServerEvent.USERS, this.getUsersInStream(streamingId));

    if (signaling.users?.length === 0) {
      this.streams.delete(streamingId);
      this.nsp.emit(ServerEvent.STREAM_CLOSED, streamingId);
      this.nsp.to(streamingId).emit(ServerEvent.STREAM_CLOSED, streamingId);
      this.nsp.emit(ServerEvent.STREAMS, this.getAllStreamsIds());
    }
  }

  getAllStreamsIds(): string[] {
    const keys: string[] = [];
    for (const key of this.streams.keys()) {
      keys.push(key);
    }
    return keys;
  }

  getUsersInStream(streamId: string): UserStream[] {
    const signaling = this.streams.get(streamId);
    const users = signaling?.users.map((u) => {
      return {
        userId: u.userId,
        socketId: u.socketId,
      };
    });
    return users;
  }

  showStreams(id: string) {
    console.log(`stream: ${id}`);
    console.log(this.getUsersInStream(id));
  }
}
