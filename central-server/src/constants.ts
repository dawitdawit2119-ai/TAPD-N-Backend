import admin from "firebase-admin";
import { ServiceAccount } from "./data/models/service_account";
import { requireOrThrow } from "./utils";
require("dotenv").config();

export const PORT = process.env.PORT || 80;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const IS_PRODUCTION = NODE_ENV === "production";

export const DATABASE_URL = requireOrThrow(
  process.env.DATABASE_URL,
  "DATABASE_URL"
);


export const ADMIN_CREDENTIALS = JSON.parse(
  Buffer.from(
    requireOrThrow(
      process.env.ADMIN_CREDENTIALS_BASE64,
      "ADMIN_CREDENTIALS_BASE64"
    ),
    "base64"
  ).toString()
);

export const TAPP_CREDENTIALS_BASE64 = process.env.TAPP_CREDENTIALS_BASE64;

export const APP_CREDENTIALS_BASE64 = [TAPP_CREDENTIALS_BASE64].filter(
  (it) => !!it
);
export const APP_CREDENTIALS: ServiceAccount[] = APP_CREDENTIALS_BASE64.map(
  (base64) => JSON.parse(Buffer.from(base64, "base64").toString())
);
export const APPS = APP_CREDENTIALS.map((credential) =>
  admin.initializeApp(
    {
      credential: admin.credential.cert(credential as any),
    },
    credential.project_id
  )
);
