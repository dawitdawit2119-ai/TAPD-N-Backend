import { Field, InputType } from "type-graphql";

@InputType()
export class JoinStreamInput {

    @Field((type) => String, { nullable: false })
    streamingID: string;

    // @Field((type) => String, { nullable: false })
    // userID: string;

}
