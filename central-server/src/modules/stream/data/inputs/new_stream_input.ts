import { GeoPointInput } from "../../../post/data/inputs/geopoint_input";
import { Field, InputType, ID } from "type-graphql";

@InputType()
export class NewStreamInput {
  @Field((type) => String, { nullable: true })
  streamingID?: string;

  @Field((type) => String, { nullable: true })
  userToken?: string;

  @Field((type) => GeoPointInput, { nullable: true })
  coordinates?: GeoPointInput;

  @Field((type) => ID, { nullable: true })
  userId?: string;
}
