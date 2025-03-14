import { GraphQLDateTime } from "./../../../../utils";
import { ObjectType, Field, ID } from "type-graphql";
import { GraphQLJSONObject } from "graphql-type-json";
import { Notification as NotificationClass } from "@prisma/client";

@ObjectType({ description: "Modelo de las notificaciones de los usuarios" })
export class Notification implements NotificationClass {
  @Field((type) => ID)
  id: string;

  @Field((type) => ID, { nullable: true })
  from: string | null;

  @Field((type) => String, { nullable: true })
  notificationType: string | undefined;

  @Field((type) => String)
  msg: string;

  @Field((type) => String)
  title: string;

  @Field((type) => GraphQLDateTime)
  date: Date;

  @Field((type) => GraphQLJSONObject, { nullable: true })
  extras: any;

  userId: string;
}
