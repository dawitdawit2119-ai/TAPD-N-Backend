import * as admin from "firebase-admin";
import { Apps, AuthRole, PrismaClient } from "@prisma/client";

export interface SocialStandardContext {
  auth?: admin.auth.DecodedIdToken | { uid: string };
  token: string;
  app: Apps;
  prisma: PrismaClient;
  role: AuthRole;
}
