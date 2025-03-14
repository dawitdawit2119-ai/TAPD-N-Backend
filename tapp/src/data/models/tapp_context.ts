import { PrismaClient } from "@prisma/client";
import admin = require("firebase-admin");
import { GraphQLSchema } from "graphql";

export interface TappContext {
  auth?: admin.auth.DecodedIdToken;
  token?: string;
  centralSchema: GraphQLSchema;
  localSchema: GraphQLSchema;
  prisma: PrismaClient;
}
