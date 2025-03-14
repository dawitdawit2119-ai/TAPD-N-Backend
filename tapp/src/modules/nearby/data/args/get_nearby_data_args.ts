import { ArgsType, Field, Float, ID, Int } from "type-graphql";
import { GeoPointInput } from "../../../../generated/graphql";

@ArgsType()
export class GetNearbyDataArgs {
    @Field(type => GeoPointInput) 
    coordinates: GeoPointInput;

    @Field(type => Float) 
    radius: number; 
    
    @Field(type => ID, {nullable: true}) 
    userId?: string;

    @Field(type => Int, { nullable: true })
    skip?: number;

    @Field(type => Int, { nullable: true })
    take?: number;

    @Field(type => Int, { nullable: true })
    first?: number;

    @Field(type => Int, { nullable: true })
    last?: number;
}