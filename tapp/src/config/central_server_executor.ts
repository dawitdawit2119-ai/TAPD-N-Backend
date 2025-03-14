import { AsyncExecutor } from "@graphql-tools/utils";
import { print } from "graphql";
import { CENTRAL_SERVER_ENDPOINT } from "../constants";
import { fetch } from "cross-fetch";

export const centralServerExecutor: AsyncExecutor = async ({
  document,
  variables,
  context,
}) => {
  const query = print(document);
  const fetchResult = await fetch(CENTRAL_SERVER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${context?.token ?? ""}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  return fetchResult.json();
};
