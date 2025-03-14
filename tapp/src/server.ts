import admin from "firebase-admin";
import { PrismaClient } from "@prisma/client";
import { BeforeRoutesInit, OnReady, PlatformApplication } from "@tsed/common";
import { Configuration, Inject, registerProvider } from "@tsed/di";
import "@tsed/platform-express";
import "@tsed/typegraphql";
import { TypeGraphQLService } from "@tsed/typegraphql";
import cors from "cors";
import express from "express";
import { execute, GraphQLSchema, subscribe } from "graphql";
import { graphqlUploadExpress } from "graphql-upload";
import { useServer } from "graphql-ws/lib/use/ws";
import * as http from "http";
import { Server as WebSocketServer } from "ws";
import { ContextFactory } from "./config/context_factory";
import { ADMIN_CREDENTIALS, DATABASE_URL, PORT } from "./constants";
import mongoose, { Schema } from "mongoose";
import "@tsed/socketio";
import { StreamSocketService } from "./modules/streaming/services/stream.service";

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
  socketIO: {},
  imports: [StreamSocketService],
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

  @Inject("CentralSchema")
  centralSchema: GraphQLSchema;

  @Inject("LocalSchema")
  localSchema: GraphQLSchema;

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

    var UserSchema = new Schema({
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

    UserSchema.index({ coordinates: "2dsphere" });

    db.model("User", UserSchema, "User");
  }

  async $onReady(): Promise<void | Promise<any>> {
    const schema = this.typegql.getSchema("default");

    // const wsServer = new WebSocketServer({
    //   server: this.httpServer,
    //   path: "/graphql",
    // });

    // useServer(
    //   {
    //     schema,
    //     subscribe,
    //     execute,
    //     context: (ctx) =>
    //       ContextFactory.createFromWS(
    //         ctx.connectionParams,
    //         this.localSchema,
    //         this.centralSchema
    //       ),
    //   },
    //   wsServer
    // );
  }
}
