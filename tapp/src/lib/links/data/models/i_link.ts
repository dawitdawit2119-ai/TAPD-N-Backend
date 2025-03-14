import { GraphQLResolveInfo } from "graphql";
import { TappContext } from "../../../../data/models/tapp_context";

export abstract class ILink<
  Root = any,
  Args = any,
  Context = TappContext,
  RType = any
> {
  selectionSet: string | undefined;
  parentName: string;
  linkName: string;
  resolverName: string;

  resolve(
    root: Root,
    args: Args,
    context: Context,
    info: GraphQLResolveInfo
  ): RType {
    throw Error(`Resolver not implemented on ${this.constructor.name}`);
  }
}
