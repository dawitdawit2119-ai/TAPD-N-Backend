import { Field, Float, InputType } from "type-graphql";
import { GeoPoint } from "../models/geo_point";
//import admin = require("firebase-admin"); -- comment by dev/d01
import admin from 'firebase-admin'

@InputType()
export class GeoPointInput extends GeoPoint {
  @Field((type) => Float)
  latitude: number;

  @Field((type) => Float)
  longitude: number;
}
