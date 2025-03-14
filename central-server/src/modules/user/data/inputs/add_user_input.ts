import { GraphQLDateTime } from "../../../../utils";
import { Field, ID, InputType, Int } from "type-graphql";
import { User } from "../models/user";
import { Apps } from "@prisma/client";
import { GeoPoint } from "../../../post/data/models/geo_point";

@InputType({ description: "Nuevo usuario" })
export class AddUserInput implements Partial<User> {
  @Field((type) => ID, { nullable: true })
  uid?: string;

  @Field((type) => Apps, { nullable: true })
  app?: Apps;

  @Field((type) => String)
  email: string;

  @Field((type) => String, { nullable: true })
  username?: string;

  @Field((type) => String, { nullable: true })
  pass: string;

  @Field((type) => String, { nullable: true })
  name?: string;

  @Field((type) => String, { nullable: true })
  lastName?: string;

  @Field((type) => String, { nullable: true })
  language?: string;

  @Field((type) => String, { nullable: true })
  maritalStatus?: string;

  @Field((type) => String, { nullable: true })
  messagingToken?: string;

  @Field((type) => String, { nullable: true })
  sexualPreference?: string;

  @Field((type) => String, { nullable: true })
  hobby?: string;

  @Field((type) => GraphQLDateTime, { nullable: true })
  birthday?: Date;

  @Field((type) => String, { nullable: true })
  description?: string;

  @Field((type) => String, { nullable: true })
  occupation?: string;

  @Field((type) => String, { nullable: true })
  gender?: string;

  @Field((type) => String, { nullable: true })
  phone?: string;

  @Field((type) => Boolean, { nullable: true })
  isProfilePictureEnabled?: boolean;

  @Field((type) => Int, { nullable: true })
  feedChannel?: number;

  // @Field((type) => GeoPoint, { nullable: true })
  // coordinates: GeoPoint | null;
}
