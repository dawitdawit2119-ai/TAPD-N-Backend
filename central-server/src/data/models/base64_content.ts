import { Field, InputType } from "type-graphql";

@InputType()
export class Base64Content {
    @Field(type => String)
    base64Data: string;

    @Field(type => String)
    extention: string;

    @Field(type => String)
    contentType: string;
}