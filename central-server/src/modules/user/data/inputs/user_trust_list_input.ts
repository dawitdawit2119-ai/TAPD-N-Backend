import { Field, ID, InputType } from "type-graphql";

@InputType()
export class UserTrustListInput{
    @Field(type => String, {nullable: true}) 
    username?: string;

    @Field(type => String, {nullable: true}) 
    email?: string;
}