import { GeoPointInput } from '../inputs/geopoint_input';
import { ArgsType, Field, Float, Int } from "type-graphql";
import { GeoPoint } from "../models/geo_point";

@ArgsType()
export class GetNearbyPostArgs {
    @Field(type => GeoPointInput)
    coordinates: GeoPointInput;

    @Field(type => Float)
    radius: number;

    @Field(type => Int, {nullable: true})
    limit?: number;
}