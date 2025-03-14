import { ObjectType, Field, ID, Int } from "type-graphql";
import { Chat as ChatClass } from "@prisma/client";
import { GraphQLDateTime } from "../../../../utils";

@ObjectType()
export class Chat implements ChatClass {
  @Field((type) => ID)
  chatId: string;

  @Field((type) => [String])
  userIds: string[];

  @Field((type) => GraphQLDateTime)
  lastMessageDate: Date;
}
