import { ClassType } from "type-graphql";
import { TappContext } from "../../../../data/models/tapp_context";
import { ILink } from "./i_link";

export function Link(resolverName: string, root: ClassType) {
  return function <
    Args,
    ReturnValue,
    T extends {
      new (...args: any[]): ILink<any, Args, TappContext, ReturnValue>;
    }
  >(constructor: T) {
    const nameXd = constructor.name;
    const rootName = root.name;

    return class extends constructor {
      parentName: string = rootName;
      linkName: string = nameXd;
      resolverName: string = resolverName;
    };
  };
}
