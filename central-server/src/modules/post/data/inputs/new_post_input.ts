import { GeoPointInput } from "./geopoint_input";
import { FileUpload, GraphQLUpload } from "graphql-upload";
import { Field, ID, InputType } from "type-graphql";
import { Base64Content } from "../../../../data/models/base64_content";

@InputType()
export class NewPostInput {
  @Field((type) => String)
  message: string;

  @Field((type) => [GraphQLUpload], { nullable: true })
  content?: Promise<FileUpload>[];

  @Field((type) => [Base64Content], { nullable: true })
  contentBase64?: Base64Content[];

  @Field((type) => GeoPointInput, { nullable: true })
  coordinates?: GeoPointInput;

  @Field((type) => Boolean, { nullable: true })
  isStream?: boolean;

  @Field((type) => String, { nullable: true })
  streamingID?: string;

  @Field((type) => String, { nullable: true })
  userToken?: string;

  @Field((type) => Boolean, { nullable: true })
  isStreamLive?: boolean;

  @Field((type) => ID, { nullable: true })
  userId?: string;
}
