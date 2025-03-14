import { GraphQLDateTime } from "../../../../utils";
import { Field, ID, ObjectType } from "type-graphql";
import { Apps, BugReport as BugReportClass } from "@prisma/client";

@ObjectType()
export class BugReport implements BugReportClass {
  @Field((type) => ID)
  id: string;

  @Field((type) => String)
  description: string;

  @Field((type) => GraphQLDateTime)
  createdAt: Date;

  @Field((type) => GraphQLDateTime)
  updatedAt: Date;

  @Field((type) => Apps)
  app: Apps;

  pictureIds: string[];
}
