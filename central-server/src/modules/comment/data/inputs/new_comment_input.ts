import { Field, ID, InputType } from "type-graphql";

@InputType()
export class NewCommentInput {
    @Field(type => String)
    message: string;

    @Field(type => ID)
    postId: string;
}