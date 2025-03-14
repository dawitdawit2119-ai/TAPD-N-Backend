import { APP_CREDENTIALS } from "./../constants";
import assert from "assert";
import { createMethodDecorator } from "type-graphql";
import { SocialStandardContext } from "../data/models/social_standard_context";

function recursiveValue(obj: any, args: string[]): any | undefined {
  if (!obj) return undefined;
  if (args.length === 1) {
    return obj[args[0]];
  }

  return recursiveValue(obj[args[0]], args.slice(1));
}

export default function BelongsTo(...argName: string[]): MethodDecorator {
  return createMethodDecorator<SocialStandardContext | undefined>(
    async ({ context, args, root }, next) => {
      if (
        APP_CREDENTIALS.find(
          (cred) => cred.private_key.replace(/\n/g, "") === context?.token
        )
      )
        return next();

      const argsValue = recursiveValue(args, argName);
      const rootValue = recursiveValue(root, argName);

      assert(context?.auth, "Unauthorized.");
      assert(argsValue ?? rootValue === context.auth.uid, "Unauthorized.");

      await next();
    }
  );
}
