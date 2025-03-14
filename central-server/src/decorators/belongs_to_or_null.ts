import { APP_CREDENTIALS } from "./../constants";
import { MiddlewareFn, UseMiddleware } from "type-graphql";
import { SocialStandardContext } from "../data/models/social_standard_context";

export default function BelongsToOrNull(
  uidPropertyName: string,
  trustListCanWatch: Boolean = false
): PropertyDecorator {
  return UseMiddleware(<MiddlewareFn<SocialStandardContext>>(async (
    { context, root },
    next
  ) => {
    if (
      APP_CREDENTIALS.find(
        (cred) => cred.private_key.replace(/\n/g, "") === context?.token
      )
    )
      return next();
    if (!context?.auth) return null;

    if (trustListCanWatch) {
      const trustList: string[] | undefined = root?.trustList;
      if (trustList?.includes(context.auth.uid) === true) {
        return next();
      }
    }

    if (context.auth.uid === root[uidPropertyName]) {
      return next();
    } else {
      return null;
    }
  }));
}
