import { Field, ID, InputType } from "type-graphql";

@InputType()
export class NewReportInput{
    @Field(type => ID) 
    docId: string;
    
    @Field(type => String) 
    reason: string;
}