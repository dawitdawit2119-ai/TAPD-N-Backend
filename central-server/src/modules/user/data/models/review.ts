import { Field, ID, ObjectType } from "type-graphql";
import { Review as ReviewClass } from "@prisma/client";

@ObjectType()
export class Review implements ReviewClass {
  @Field((type) => ID)
  id: string;

  @Field((type) => ID)
  userId: string;

  @Field((type) => String)
  subject: string;

  @Field((type) => String)
  message: string;

  createdBy: string;
}
