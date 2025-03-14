import { FileRepository } from "./../files/data/repositories/file.repository";
import { GraphQLDateTime } from "../../utils";
import { SubscriptionTopics } from "./../../data/models/subscription_topics";
import { UserRepository } from "./../user/data/repositories/user.repository";
import { ChatRepository } from "./data/repositories/chat.repository";
import { APP_CREDENTIALS } from "../../constants";
import {
  Arg,
  Query,
  FieldResolver,
  Root,
  Mutation,
  Int,
  ID,
  Ctx,
  Authorized,
  Subscription,
  PubSub,
  PubSubEngine,
} from "type-graphql";

import { saveBase64File, saveFile } from "../../utils";
// import assert = require("assert"); -- comment by dev/d01
import assert from 'assert';
import { Chat } from "./data/models/chat";
import { ChatMessage } from "./data/models/chat_message";
import { ChatMessageInput } from "./data/inputs/chat_message_input";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import BelongsTo from "../../decorators/belongs_to";
import { User } from "../user/data/models/user";
import { CreateChatInput } from "./data/inputs/create_chat_input";
import UserIsIn from "../../decorators/user_is_in";
import { BasicPaginationInput } from "../../data/inputs/basic_pagination_input";
import { FileData } from "../../data/models/file_data";
import { ResolverService } from "@tsed/typegraphql";

@ResolverService(Chat)
export class ChatResolver {
  constructor(
    private chatRepository: ChatRepository,
    private userRepository: UserRepository,
    private fileRepository: FileRepository
  ) { }

  @BelongsTo("userId")
  @Query((returns) => [Chat])
  async chats(@Arg("userId", (type) => ID) userId: string) {
    return this.chatRepository.getAll(userId);
  }

  @Authorized()
  @Query((returns) => Chat)
  async chat(
    @Arg("chatId", (type) => ID) chatId: string,
    @Ctx() context: SocialStandardContext
  ) {
    const chatData = await this.chatRepository.get(chatId);

    assert(
      chatData.userIds.includes(context.auth.uid) ||
      APP_CREDENTIALS.find(
        (cred) => cred.private_key.replace(/\n/g, "") === context?.token
      ),
      "Unauthorized."
    );

    return chatData;
  }

  @UserIsIn("chat", "userIds")
  @FieldResolver((returns) => User)
  async me(@Root() chat: Chat, @Ctx() context: SocialStandardContext) {
    return this.userRepository.getWithoutValidation(context.auth.uid);
  }

  @UserIsIn("chat", "userIds")
  @FieldResolver((returns) => [User])
  async receivers(@Root() chat: Chat, @Ctx() context: SocialStandardContext) {
    return this.userRepository.getAllIn(
      undefined,
      chat.userIds.filter((it) => it !== context.auth.uid)
    );
  }

  @Authorized()
  @Query((returns) => [ChatMessage])
  async chatMessages(
    @Arg("chatId", (type) => ID) chatId: string,
    @Arg("paginate", (type) => BasicPaginationInput, { nullable: true })
    pagination: BasicPaginationInput,
    @Ctx() context: SocialStandardContext
  ) {
    const chat = await this.chatRepository.get(chatId);

    assert(chat.userIds.includes(context.auth.uid), "Unauthorized.");

    return this.chatRepository.messages(
      chatId,
      pagination.skip,
      pagination.take
    );
  }

  @Authorized()
  @Mutation((returns) => Chat)
  async createChat(
    @Arg("data", (type) => CreateChatInput) { to }: CreateChatInput,
    @Ctx() context: SocialStandardContext
  ) {
    const userIds = [...to, context.auth.uid].filter(
      (value, index, self) => self.indexOf(value) === index
    );

    return (
      (await this.chatRepository.getByParticipants(userIds)) ??
      (await this.chatRepository.create({
        userIds: userIds,
      }))
    );
  }

  @Authorized()
  @Subscription((type) => ChatMessage, {
    topics: ({ args }) =>
      `${SubscriptionTopics.NEW_CHAT_MESSAGE}_${args.chatId}`,
  })
  async onNewChatMessage(
    @Root() message: ChatMessage,
    @Arg("chatId", (type) => ID) chatId: string,
    @Ctx() context: SocialStandardContext
  ): Promise<ChatMessage> {
    const chat = await this.chatRepository.get(chatId);
    assert(chat.userIds.includes(context.auth.uid), "Unauthorized.");

    return message;
  }

  @Authorized()
  @Mutation((returns) => ChatMessage)
  async sendChatMessage(
    @Arg("data", (type) => ChatMessageInput)
    { content, contentBase64, ...data }: ChatMessageInput,
    @Ctx() context: SocialStandardContext,
    @PubSub() pubsub: PubSubEngine
  ) {
    const contentUris: Omit<FileData, "id">[] = [];

    const chat = await this.chatRepository.get(data.chatId);
    assert(chat.userIds.includes(context.auth.uid), "Unauthorized.");

    if (content) {
      for (const file of content) {
        contentUris.push(await saveFile(file, `chats/${data.chatId}`));
      }
    }

    if (contentBase64) {
      for (const file of contentBase64) {
        contentUris.push(await saveBase64File(file, `chats/${data.chatId}`));
      }
    }

    const files = await this.fileRepository.addMany(contentUris);

    const message = this.chatRepository.sendMessage(data.chatId, {
      ...data,
      contentIds: files.map((it) => it.id),
      date: new Date(),
      User: {
        connect: {
          uid: context.auth.uid,
        },
      },
    });

    await pubsub.publish(
      `${SubscriptionTopics.NEW_CHAT_MESSAGE}_${data.chatId}`,
      message
    );

    return message;
  }

  @Authorized()
  @FieldResolver((returns) => [ChatMessage])
  async messages(
    @Root() chat: Chat,
    @Arg("paginate", (type) => BasicPaginationInput)
    pagination: BasicPaginationInput,
    @Ctx() context: SocialStandardContext
  ) {
    return await this.chatMessages(chat.chatId, pagination, context);
  }

  @FieldResolver((type) => Int)
  messageCount(@Root() chat: Chat): Promise<number> {
    return this.chatRepository.messageCount(chat.chatId);
  }

  @FieldResolver((type) => ChatMessage, { nullable: true })
  async lastMessage(@Root() chat: Chat): Promise<ChatMessage> {
    return (await this.chatRepository.messages(chat.chatId, 0, 1))[0];
  }
}
