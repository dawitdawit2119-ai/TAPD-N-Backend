import { TappContext } from '../data/models/tapp_context';
import assert from "assert";
import { createMethodDecorator } from "type-graphql";

function recursiveValue(obj: any, args: string[]): any | undefined {
  if(!obj) return undefined;
  if(args.length === 1){
    return obj[args[0]];
  }

  return recursiveValue(obj[args[0]], args.slice(1));
}

export default function UserIsIn(...argName: string[]): MethodDecorator {
  return createMethodDecorator<TappContext | undefined>(async ({ context, args, root }, next) => {
    const argsValue = recursiveValue(args, argName);
    const rootValue = recursiveValue(root, argName);
    const value = argsValue ?? rootValue;

    assert(Array.isArray(value), "Value is not an Array");
    assert(context?.auth, "Unauthorized.");
    assert(value === context.auth.uid, "Unauthorized.");

    await next();
  });
}