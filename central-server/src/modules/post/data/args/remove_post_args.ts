import { Field, ID, InputType } from "type-graphql";

@InputType()
export class RemovePostArgs {
    @Field(type => ID, { nullable: false })
    postId: string;
}