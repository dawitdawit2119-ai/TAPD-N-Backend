import { TappContext } from "../data/models/tapp_context";
import { AuthChecker } from "type-graphql";
import { AuthRole } from "../generated/graphql";

export const authChecker: AuthChecker<TappContext, AuthRole> = async (
  { context },
  roles: AuthRole[]
): Promise<boolean> => {
  if (!context?.auth) return false;
  if (context?.auth && roles.length === 0) return true;

  return true;
};
