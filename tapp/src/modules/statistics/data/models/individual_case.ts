import { GraphQLJSONObject } from "graphql-type-json";
import { Field, ID, ObjectType } from "type-graphql";
import { GraphQLDateTime } from "../../../../utils";
import { IndividualCase as IndividualCaseClass } from "@prisma/client";

@ObjectType()
export class IndividualCase implements IndividualCaseClass {
  @Field((type) => GraphQLDateTime)
  date: Date;

  @Field((type) => Boolean)
  isHelpMe: boolean;

  @Field((type) => ID)
  userId: string;

  @Field((type) => [String])
  receiversIds: string[];

  @Field((type) => GraphQLJSONObject, { nullable: true })
  extras: any | null;

  @Field((type) => String, { nullable: true })
  audioUrl: string | null;

  id: string;
  dayStatisticStatId: string;
}
