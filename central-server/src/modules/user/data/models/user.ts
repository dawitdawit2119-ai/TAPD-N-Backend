import {
  ObjectType,
  Field,
  ID,
  Int,
  Authorized,
  registerEnumType,
} from "type-graphql";
import BelongsToOrNull from "../../../../decorators/belongs_to_or_null";
import { Apps, AuthRole, User as UserClass } from "@prisma/client";
import { GraphQLDateTime } from "../../../../utils";
import { GeoPoint } from "../../../post/data/models/geo_point";

@ObjectType({ description: "Modelo de los usuarios" })
export class User implements UserClass {
  @Field((type) => ID)
  uid: string;

  @Field((type) => String)
  email: string;

  @Field((type) => String, { nullable: true })
  username: string | null;

  @BelongsToOrNull("uid", true)
  @Field((type) => String, { nullable: true })
  name: string | null;

  @BelongsToOrNull("uid", true)
  @Field((type) => String, { nullable: true })
  lastName: string | null;

  @Field((type) => String, { nullable: true })
  language: string | null;

  @Field((type) => String, { nullable: true })
  maritalStatus: string | null;

  @Field((type) => String, { nullable: true })
  sexualPreference: string | null;

  @Field((type) => String, { nullable: true })
  hobby: string | null;

  @Field((type) => GraphQLDateTime, { nullable: true })
  birthday: Date | null;

  @Field((type) => String, { nullable: true })
  description: string | null;

  @Field((type) => String, { nullable: true })
  gender: string | null;

  @BelongsToOrNull("uid", true)
  @Field((type) => String, { nullable: true })
  phone: string | null;

  @Field((type) => String, { nullable: true })
  occupation: string | null;

  @BelongsToOrNull("uid")
  @Field((type) => [String], { nullable: true, name: "trustList" })
  trustListIds: string[];

  @Field((type) => Boolean)
  isOfficer: boolean;

  @Field((type) => Boolean)
  isDirector: boolean;

  @Authorized(AuthRole.ADMIN)
  @Field((type) => Int)
  feedChannel: number;

  @BelongsToOrNull("uid")
  @Field((type) => Boolean)
  isProfilePictureEnabled: boolean;

  @Field((type) => Boolean)
  verified: boolean;

  @Authorized(AuthRole.ADMIN)
  @Field((type) => AuthRole)
  role: AuthRole;

  // @Field((type) => GeoPoint, { nullable: true })
  // coordinates: GeoPoint | null;

  /** @deprecated Ya no se almacena en este campo */
  messagingToken: string | null;

  profilePictureId: string;
  followingIds: string[];
  universal: boolean;
  blockedIds: string[];


}

registerEnumType(AuthRole, {
  name: "AuthRole",
});

registerEnumType(Apps, {
  name: "AppNames",
});
