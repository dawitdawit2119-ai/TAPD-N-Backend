import { ArgsType, Field, Float, Int } from "type-graphql";

@ArgsType()
export class NearbyPostsInput {
  @Field((type) => Int, { nullable: true })
  limit?: number;

  @Field((type) => Float)
  radius!: number;
}
