import { ServiceAccount } from "./../data/models/service_account";
import { APPS, APP_CREDENTIALS } from "./../constants";
import { Apps, AuthRole, PrismaClient } from "@prisma/client";
import { InjectorService } from "@tsed/common";
import express from "express";
import { SocialStandardContext } from "../data/models/social_standard_context";
import admin from "firebase-admin";
import { UserRepository } from "../modules/user/data/repositories/user.repository";
import prisma from "../lib/prisma";

export class ContextFactory {
  static async findDecodedToken(
    idToken: string
  ): Promise<admin.auth.DecodedIdToken | undefined> {
    for (const app of APPS) {
      const token = app.auth().verifyIdToken(idToken);

      if (token) return token;
    }

    return undefined;
  }

  static async createFromToken(
    accessToken: string | undefined
  ): Promise<SocialStandardContext> {
    if (accessToken && accessToken.length > 0) {
      try {
        const systemToken = APP_CREDENTIALS.find(
          (cred) => cred.private_key.replace(/\n/g, "") === accessToken
        );

        if (systemToken) {
          return {
            token: accessToken,
            app: ContextFactory.projectIdToApp(systemToken.project_id),
            role: AuthRole.ADMIN,
            prisma,
          };
        }

        const apiToken = await prisma.apiKey.findUnique({
          where: {
            key: accessToken,
          },
        });

        if (apiToken) {
          return {
            token: accessToken,
            app: Apps.TAPP,
            role: AuthRole.ADMIN,
            prisma,
            auth: {
              uid: apiToken.userId,
            },
          };
        }

        const decodedToken = await this.findDecodedToken(accessToken);

        if (decodedToken) {
          const userRepository = new UserRepository(prisma);
          const user = await userRepository.getWithoutValidation(
            decodedToken.uid
          );
          return {
            token: accessToken,
            auth: decodedToken,
            app: ContextFactory.projectIdToApp(decodedToken.aud as any),
            role: user.role,
            prisma,
          };
        }
      } catch (e) {
        console.error(e.message);
      }
    }

    return undefined;
  }

  static async createFromHTTP(
    req: express.Request
  ): Promise<SocialStandardContext> {
    const authHeader = req.headers.authorization;
    const tokenSplit = authHeader?.split(" ");
    const token = [tokenSplit?.shift(), tokenSplit?.join(" ")];

    return this.createFromToken(token[1]);
  }

  static async createFromWS(
    connectionParams?: any
  ): Promise<SocialStandardContext> {
    return this.createFromToken(connectionParams.token);
  }

  static projectIdToApp(projectId: ServiceAccount["project_id"]): Apps {
    switch (projectId) {
      case "sstandardtapp":
        return Apps.TAPP;
    }
  }
}
