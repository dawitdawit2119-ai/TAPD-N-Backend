import { ArgsType, Field, Float, Int } from "type-graphql";

@ArgsType()
export class NearbyUsersInput {
  @Field((type) => Float)
  radius: number;

  @Field((type) => Int, { nullable: true })
  skip?: number;

  @Field((type) => Int, { nullable: true })
  take?: number;

  @Field((type) => Int, { nullable: true })
  first?: number;

  @Field((type) => Int, { nullable: true })
  last?: number;
}
