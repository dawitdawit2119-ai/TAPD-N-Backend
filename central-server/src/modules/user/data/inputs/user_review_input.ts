import { Field, ID, InputType } from "type-graphql";

@InputType()
export class UserReviewInput{
    @Field(type => ID) 
    userId: string;
    
    @Field(type => String) 
    subject: string;

    @Field(type => String) 
    message: string;
}