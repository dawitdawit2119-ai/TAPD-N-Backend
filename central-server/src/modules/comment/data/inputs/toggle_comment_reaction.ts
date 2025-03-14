import { Field, ID, InputType } from "type-graphql";


@InputType()
export class ToggleCommentReactionInput {
    @Field(type => ID)
    commentId: string;
    
    @Field(type => ID)
    userId: string;
}