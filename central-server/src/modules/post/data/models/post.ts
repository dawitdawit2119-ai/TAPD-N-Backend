import { GraphQLDateTime } from "../../../../utils";
import { ObjectType, Field, ID, Float } from "type-graphql";
import { GeoPoint } from "./geo_point";
import { Post as PostClass } from "@prisma/client";

@ObjectType({ description: "Modelo de las publicaciones de los usuarios" })
export class Post implements PostClass {
  @Field((type) => ID)
  postId: string;

  @Field((type) => GraphQLDateTime)
  date: Date;

  @Field((type) => [String])
  dislikes: string[];

  @Field((type) => [String])
  likes: string[];

  @Field((type) => String)
  message: string;

  @Field((type) => ID)
  userId: string;

  @Field((type) => GeoPoint, { nullable: true })
  coordinates: GeoPoint | null;

  contentIds: string[];

  @Field((type) => Boolean)
  isStream: boolean;

  @Field((type) => Boolean, { nullable: true })
  isStreamLive: boolean;

  @Field((type) => String, { nullable: true })
  recordingUrl: string;

  @Field((type) => String, { nullable: true })
  userToken: string;

  @Field((type) => String, { nullable: true })
  streamingID: string;
}

@ObjectType({
  description: "Modelo de las publicaciones de los usuarios con distancia",
})
export class GeolocatedPost extends Post {
  @Field((type) => Float)
  distance: number;
}
