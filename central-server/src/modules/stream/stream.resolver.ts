import { Arg, Mutation, Ctx, Query } from "type-graphql";
import { Post } from "../post/data/models/post";
import { GeoPoint } from "../post/data/models/geo_point";
import { ResolverService } from "@tsed/typegraphql";
import { StreamRepository } from "./repositories/stream.repository";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import { NewPostInput } from "../post/data/inputs/new_post_input";
import { EndStreamInput } from "./data/inputs/end_stream_input";
import { NotificationRepository } from "../notification/data/repositories/notification.repository";
import { PrismaClient, Prisma } from "@prisma/client";

@ResolverService(Post)
export class StremResolver {
  constructor(
    private streamRepository: StreamRepository,
    private notificationRepository: NotificationRepository
  ) {}

  @Mutation((returns) => Post)
  async startNewStream(
    @Arg("data", (type) => NewPostInput)
    { ...data }: NewPostInput
  ) {
    try {
      const userId = data.userId;
      delete data.userId;
      const post = await this.streamRepository.create({
        ...data,
        message: data.message,
        isStream: true,
        isStreamLive: true,
        User: {
          connect: {
            uid: userId,
          },
        },
        // userId: data.userId, // userId isn't part of the Prisma schema
        coordinates: data.coordinates
          ? {
              type: "Point",
              coordinates: [
                data.coordinates.longitude,
                data.coordinates.latitude,
              ],
              longitude: data.coordinates.longitude,
              latitude: data.coordinates.latitude,
            }
          : undefined,
      });

      console.log({ post });

      const users = await this.streamRepository.near(
        new GeoPoint(data.coordinates.latitude, data.coordinates.longitude),
        data.userId,
        10_000
      );

      const userIds = users.map((it) => it.id).filter((id) => id != userId);

      if (userIds.length === 0) return post;

      const user = await new PrismaClient().user.findUnique({
        where: { _id: userId },
      });

      if (!user) return post;

      await this.notificationRepository.send(
        {
          from: userId,
          title: "New Stream",
          msg: `${user.name} ${user.lastName} has started a stream`,
          notificationType: "NEW_STREAM",
          extras: {
            streamId: post.postId,
            streamingId: data.streamingID,
            userId: userId,
          },
        },
        userIds
      );

      return post;
    } catch (error) {
      console.log("error while pos.....", error);
    }
  }

  @Mutation((returns) => Post)
  async joinStream(
    @Arg("data", (type) => NewPostInput)
    { ...data }: NewPostInput,
    @Ctx() context: SocialStandardContext
  ) {
    const post = await this.streamRepository.create({
      ...data,
      message: data.message,
      isStream: true,
      isStreamLive: true,
      // User: {
      //     connect: {
      //         uid: data.userId,
      //     },
      // },
      coordinates: data.coordinates
        ? GeoPoint.toGeoJSON(
            new GeoPoint(data.coordinates.latitude, data.coordinates.longitude)
          )
        : undefined,
    });

    return post;
  }

  @Query((returns) => Post, { nullable: true })
  async fetchStreamDetails(
    @Arg("streamingID", (type) => String) streamingID: string
  ) {
    try {
      const post = this.streamRepository.fetchStreamDetails(streamingID);
      console.log("stream details", post);
      return post;
    } catch (error) {
      console.log("error while fetching stream details....", error);
      return {};
    }
  }

  @Mutation((returns) => Post, { nullable: true })
  async endStream(
    @Arg("data", (type) => EndStreamInput)
    { ...data }: EndStreamInput
  ) {
    try {
      const post = await this.streamRepository.update(data);
      console.log("stream ended...", post);
      return post;
    } catch (error) {
      console.log("error while ending the stream.....", error);
      return {};
    }
  }
}
