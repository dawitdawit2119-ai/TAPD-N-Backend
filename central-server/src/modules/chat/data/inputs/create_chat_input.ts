import { Length } from "class-validator";
import { Field, ID, InputType } from "type-graphql";


@InputType()
export class CreateChatInput {
  @Length(1, 50)
  @Field(type => [ID])
  to: string[];
}