import { APP_CREDENTIALS } from "./../constants";
import { SocialStandardContext } from "../data/models/social_standard_context";
import { AuthChecker } from "type-graphql";
import { AuthRole } from "@prisma/client";

export const authChecker: AuthChecker<SocialStandardContext, AuthRole> = async (
  { context },
  roles: AuthRole[]
): Promise<boolean> => {
  if (
    APP_CREDENTIALS.find(
      (cred) => cred.private_key.replace(/\n/g, "") === context?.token
    )
  )
    return true;

  if (!context?.auth) return false;
  if (context?.auth && roles.length === 0) return true;
  if (context?.auth && roles.includes(AuthRole.CUSTOMER)) return true;
  if (context?.auth && roles.includes(AuthRole.ADMIN)) return true;

  return roles.includes(context.role);
};
