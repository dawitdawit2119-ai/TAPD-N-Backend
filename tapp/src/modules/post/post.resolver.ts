import { ResolverService } from "@tsed/typegraphql";
import { NotificationRepository } from "../../data/repositories/notification";
import { UserRepository } from "../user/data/repositories/user.repository";
import { Arg, Authorized, Ctx, Info } from "type-graphql";
import {
  GetUserNotificationInfo,
  NewPostInput,
  User,
} from "../../generated/graphql";
import { TappContext } from "../../data/models/tapp_context";
import { delegateToSchema } from "@graphql-tools/delegate";
import { GeoPoint } from "../nearby/data/models/geo_point";
import { NearbyData } from "../nearby/data/models/nearby_data";
import { distanceTo } from "geolocation-utils";
import { request } from "graphql-request";
import {
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";
import assert from "assert";
import { isStream } from "@tsed/core";
import { GraphQLResolveInfo } from "graphql";

@ResolverService()
export class PostResolver {
  constructor(
    private userRepository: UserRepository,
    private notificationRepository: NotificationRepository
  ) {}

  @Authorized()
  async createPost(
    @Arg("data", (type) => NewPostInput) data: NewPostInput,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const globalUser = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUserNotificationInfo,
      {
        userId: context.auth.uid,
      },
      SYSTEM_ACCESS_HEADERS
    );
    assert(!data.isStream || data.coordinates, "Stream must have coordinates");
    const response = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "sendPost",
      args: data,
      context,
      info,
    });

    if (data.isStream) {
      const users = await this.userRepository.near(
        new GeoPoint(data.coordinates.latitude, data.coordinates.longitude),
        context.auth.uid,
        100
      );

      const userIds = users.map((it) => it.id);

      this.notificationRepository.send(
        {
          from: context.auth.uid,
          title: "New Stream",
          msg: `${globalUser.user.name} ${globalUser.user.surname} has started a stream`,
          notificationType: "NEW_STREAM",
          extras: {
            streamId: response.id,
          },
        },
        userIds,
        context.token
      );
    }

    return response;
  }

  //end stream by making isStreamLive false
  @Authorized()
  async endStream(
    @Arg("postId", (type) => String) postId: string,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const response = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "endStream",
      args: { postId },
      context,
      info,
    });

    return response;
  }

  //public endpoint for cloud recording callback
  async handleRecordingCallback(
    @Arg("app_id") appId: number,
    @Arg("task_id") taskId: string,
    @Arg("room_id") roomId: string,
    @Arg("event_type") eventType: number,
    @Arg("message") message: string,
    @Arg("nonce") nonce: string,
    @Arg("timestamp") timestamp: string,
    @Arg("signature") signature: string,
    @Arg("sequence") sequence: number,
    @Arg("detail", { nullable: true }) detail?: any
  ) {
    // Log all incoming data
    console.log("Recording Callback Received:", {
      appId,
      taskId,
      roomId,
      eventType,
      message,
      nonce,
      timestamp,
      signature,
      sequence,
      detail,
    });

    // Return success status
    return { success: true };
  }
}
