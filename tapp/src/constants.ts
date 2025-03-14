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

export const CENTRAL_SERVER_ENDPOINT = requireOrThrow(
  process.env.CENTRAL_SERVER_ENDPOINT,
  "CENTRAL_SERVER_ENDPOINT"
);

export const SYSTEM_ACCESS_HEADERS = {
  Authorization: `Bearer ${ADMIN_CREDENTIALS.private_key.replace(/\n/g, "")}`,
};
