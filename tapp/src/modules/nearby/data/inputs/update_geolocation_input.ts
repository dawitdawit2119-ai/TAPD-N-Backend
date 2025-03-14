import { Field, Float, ID, InputType } from "type-graphql";

@InputType()
export class UpdateGeolocationInput{
    @Field(type => Float) 
    latitude: number;
    
    @Field(type => Float) 
    longitude: number;
}