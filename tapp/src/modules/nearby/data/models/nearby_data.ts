import { ObjectType, Field, ID, Float } from "type-graphql";

@ObjectType()
export class NearbyData {
  @Field((type) => ID)
  userId: string;

  @Field((type) => Float)
  distance: number;
}
