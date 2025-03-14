import { Field, ID, InputType } from "type-graphql";

@InputType()
export class NewBlockedUserInput{
    @Field(type => ID) 
    blockedUserId: string;
}