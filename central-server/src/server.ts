import mongoose, { Schema } from "mongoose";
import admin from "firebase-admin";
import { PrismaClient } from "@prisma/client";
import {
  $log,
  BeforeRoutesInit,
  OnReady,
  PlatformApplication,
} from "@tsed/common";
import { Configuration, Inject, registerProvider } from "@tsed/di";
import "@tsed/platform-express";
import "@tsed/typegraphql";
import { TypeGraphQLService } from "@tsed/typegraphql";
import { ExpressContext } from "apollo-server-express";
import cors from "cors";
import express from "express";
import { execute, GraphQLError, subscribe } from "graphql";
import { PubSub } from "graphql-subscriptions";
import { graphqlUploadExpress } from "graphql-upload";
import { useServer } from "graphql-ws/lib/use/ws";
import * as http from "http";
import { Server as WebSocketServer } from "ws";
import { authChecker } from "./config/auth_checker";
import { ContextFactory } from "./config/context_factory";
import {
  ADMIN_CREDENTIALS,
  DATABASE_URL,
  IS_PRODUCTION,
  PORT,
} from "./constants";
import * as components from "./modules";

const pubsub = new PubSub();

registerProvider({
  provide: PubSub,
  useValue: pubsub,
});

registerProvider({
  provide: PrismaClient,
  useValue: new PrismaClient(),
});

@Configuration({
  port: PORT,
  logger: {
    logRequest: false,
  },
  rootDir: __dirname,
  acceptMimes: ["application/json"],
  typegraphql: {
    default: {
      path: "/graphql",
      resolvers: Object.values(components) as any,
      buildSchemaOptions: {
        dateScalarMode: "timestamp",
        authChecker,
        pubSub: pubsub,
      },
      introspection: true,
      context: (expressContext: ExpressContext) =>
        ContextFactory.createFromHTTP(expressContext.req as any),
      formatError: (err: GraphQLError) => {
        $log.error(
          err.message,
          err.path,
          err.extensions?.exception?.stacktrace
        );
        return err;
      },
    },
  },
})
export class Server implements BeforeRoutesInit, OnReady {
  @Inject()
  app: PlatformApplication;

  @Configuration()
  settings: Configuration;

  @Inject()
  private typegql: TypeGraphQLService;

  @Inject()
  httpServer: http.Server;

  async $beforeRoutesInit(): Promise<void> {
    await this.initDatabaseIndexes();

    admin.initializeApp({
      credential: admin.credential.cert(ADMIN_CREDENTIALS),
    });

    this.app
      .use(express.json({ limit: "50mb" }))
      .use(express.urlencoded({ limit: "50mb", extended: true }))
      .use(
        cors({
          credentials: true,
          origin: "*",
        })
      )
      .use(
        graphqlUploadExpress({
          maxFieldSize: 100 * 1024 * 1024,
          maxFileSize: 10 * 1024 * 1024,
          maxFiles: 10,
        })
      );
  }

  async initDatabaseIndexes() {
    const db = (await mongoose.connect(DATABASE_URL)).connection;

    var PostSchema = new Schema({
      coordinates: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },
        coordinates: {
          type: [Number],
          default: [0, 0],
        },
      },
    });

    PostSchema.index({ coordinates: "2dsphere" });

    db.model("Post", PostSchema, "Post");
  }

  async $onReady(): Promise<void | Promise<any>> {
    const schema = this.typegql.getSchema("default");

    const wsServer = new WebSocketServer({
      server: this.httpServer,
      path: "/graphql",
    });

    useServer(
      {
        schema,
        subscribe,
        execute,
        context: (ctx) => ContextFactory.createFromWS(ctx.connectionParams),
      },
      wsServer
    );
  }
}
