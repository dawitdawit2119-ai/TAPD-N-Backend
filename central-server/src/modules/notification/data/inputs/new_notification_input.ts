import { GraphQLJSONObject } from "graphql-type-json";
import { Field, ID, InputType } from "type-graphql";

@InputType()
export class NewNotificationInput {
  @Field((type) => ID)
  userId: string;

  @Field((type) => ID, { nullable: true })
  from?: string;

  @Field((type) => String, { nullable: true })
  notificationType?: string;

  @Field((type) => String)
  msg: string;

  @Field((type) => String)
  title: string;

  @Field((type) => GraphQLJSONObject, { nullable: true })
  extras: any;
}
