import { Field, InputType } from "type-graphql";

@InputType()
export class EndStreamInput {


    @Field((type) => String, { nullable: false })
    streamingID?: string;

    @Field((type) => String, { nullable: false })
    postId?: string;

}
