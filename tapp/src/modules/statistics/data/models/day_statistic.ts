import { ObjectType, Field, Int, ID } from "type-graphql";
import { GraphQLJSONObject } from "graphql-type-json";
import { IndividualCase } from "./individual_case";
import { DayStatistic as DayStatisticClass } from "@prisma/client";
import { GraphQLDateTime } from "../../../../utils";

@ObjectType()
export class DayStatistic implements DayStatisticClass {
  id: string;

  @Field((type) => ID)
  statId: string;

  @Field((type) => ID)
  cityId: string;

  @Field((type) => GraphQLJSONObject)
  emergencyByHour: any;

  @Field((type) => GraphQLJSONObject)
  receiversByHour: any;

  @Field((type) => Int)
  emergencyCount: number;

  @Field((type) => Int)
  helpMeCount: number;

  @Field((type) => GraphQLDateTime)
  date: Date;

  @Field((type) => Int)
  otherEmergenciesCount: number;
}
