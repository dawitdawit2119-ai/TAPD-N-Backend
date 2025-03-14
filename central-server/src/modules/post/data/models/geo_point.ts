import { Prisma } from "@prisma/client";
import { Field, Float, ObjectType } from "type-graphql";
//import admin = require("firebase-admin"); --comment by dev / d01
import admin from "firebase-admin";

@ObjectType()
export class GeoPoint implements Prisma.JsonObject {
  constructor(latitude: number, longitude: number) {
    this.coordinates = [latitude, longitude];
    this.latitude = latitude;
    this.longitude = longitude;
  }

  [x: string]: Prisma.JsonValue;

  @Field((type) => String)
  type: string = "Point";

  @Field((type) => [Float])
  coordinates: [number, number];

  @Field((type) => Float)
  latitude: number;

  @Field((type) => Float)
  longitude: number;

  static toGeoJSON(geoPoint?: GeoPoint): Prisma.JsonObject {
    return {
      type: "Point",
      coordinates: [geoPoint.longitude, geoPoint.latitude],
      latitude: geoPoint.latitude,
      longitude: geoPoint.longitude,
    };
  }

  static fromGeoJSON(geopoint?: Prisma.JsonObject): GeoPoint | undefined {
    if (geopoint) {
      return new GeoPoint(
        Number(geopoint.latitude),
        Number(geopoint.longitude)
      );
    } else {
      return undefined;
    }
  }
}
