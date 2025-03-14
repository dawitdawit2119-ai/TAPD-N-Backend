import { Field, ObjectType } from "type-graphql";

@ObjectType()
export class UserStream {
  @Field((type) => String)
  userId: string;
  @Field((type) => String)
  socketId: string;
  @Field((type) => String, { nullable: true })
  streamingId?: string;
  @Field((type) => String, { nullable: true })
  token?: string;
}
