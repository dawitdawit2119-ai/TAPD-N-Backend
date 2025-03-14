import { Field, ObjectType } from "type-graphql";
import { UserStream } from "./user_stream";


@ObjectType()
export class Room {
  users: UserStream[];
  @Field((type) => String, { nullable: true })
  offerUserId?: string;
  @Field((type) => String, { nullable: true })
  offerSocketId?: string;
}
