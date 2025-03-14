import { GraphQLDateTime } from "../../../../utils";
import { Field, ID, ObjectType } from "type-graphql";
import { ChatMessage as ChatMessageClass } from "@prisma/client";

@ObjectType()
export class ChatMessage implements ChatMessageClass {
  @Field((type) => ID)
  messageId: string;

  @Field((type) => ID)
  chatId: string;

  @Field((type) => ID)
  userId: string;

  @Field((type) => String)
  message: string;

  @Field((type) => GraphQLDateTime)
  date: Date;

  contentIds: string[];
}
