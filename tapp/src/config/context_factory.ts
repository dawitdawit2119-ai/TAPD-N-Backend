import {PrismaClient} from "@prisma/client";
import {InjectorService} from "@tsed/common";
import express from "express";
import {TappContext} from "../data/models/tapp_context";
import admin from "firebase-admin";
import {GraphQLSchema} from "graphql";

export class ContextFactory {
  private static async generateBaseContext() {
    const injector = new InjectorService();
    await injector.loadAsync();

    return {
      prisma: injector.get(PrismaClient),
    };
  }

  static async createFromToken(
    accessToken: string | undefined,
    localSchema?: GraphQLSchema ,
    centralSchema?: GraphQLSchema,
  ): Promise<TappContext> {
    if (accessToken && accessToken.length > 0) {
      try {
        const decodedToken = await admin.auth().verifyIdToken(accessToken);

        if (decodedToken) {
          return {
            ...(await this.generateBaseContext()),
            token: accessToken,
            auth: decodedToken,
            localSchema,
            centralSchema,
          };
        }
      } catch (e) {
        console.error(e.message);
      }
    }

    return {
      ...(await this.generateBaseContext()),
      localSchema: localSchema,
      centralSchema: centralSchema,
    };
  }

  static async createFromHTTP(
    req: express.Request,
    localSchema: GraphQLSchema,
    centralSchema: GraphQLSchema
  ): Promise<TappContext> {
    const authHeader = req.headers.authorization;
    const tokenSplit = authHeader?.split(" ");
    const token = [tokenSplit?.shift(), tokenSplit?.join(" ")];

    return this.createFromToken(token[1], localSchema, centralSchema);
  }

  static async createFromWS(
    connectionParams: any | undefined,
    localSchema: GraphQLSchema,
    centralSchema: GraphQLSchema
  ): Promise<TappContext> {
    return this.createFromToken(
      connectionParams.token,
      localSchema,
      centralSchema
    );
  }
}
