import { Max, Min } from "class-validator";
import { Field, InputType, Int } from "type-graphql";


@InputType()
export class BasicPaginationInput {
  @Min(1)
  @Max(100)
  @Field(type => Int)
  take: number;

  @Min(1)
  @Max(100)
  @Field(type => Int)
  skip: number;
}