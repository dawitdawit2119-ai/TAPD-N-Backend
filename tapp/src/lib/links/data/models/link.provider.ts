import { $log } from "@tsed/common";
import { IResolvers } from "@graphql-tools/utils";
import { Injectable, InjectorService } from "@tsed/di";
import { ILink } from "./i_link";
import * as links from "../../../../modules/links";
import { ClassType } from "type-graphql";

const injector = new InjectorService();
injector.loadSync();

@Injectable()
export class LinkProvider {
  private providers: ClassType<ILink<any>>[] = Object.values(links) as any[];

  addLink(link: ClassType<ILink<any>>) {
    this.providers.push(link);
  }

  build(): IResolvers {
    const instances = this.providers.map<ILink<any>>((Clazz) =>
      injector.invoke(Clazz)
    );

    if ("table" in console) {
      $log.info("Links loaded:");

      (console as any).table(
        instances.map((it) => ({
          Resolver: it.resolverName,
          Name: it.linkName,
          Parent: it.parentName,
        }))
      );
    }

    const res: IResolvers = {};

    for (const inst of instances) {
      if (!res[inst.parentName]) res[inst.parentName] = {};
      if (res[inst.parentName][inst.resolverName])
        throw Error(`Duplicated link resolver "${inst.resolverName}"`);

      res[inst.parentName][inst.resolverName] = {
        selectionSet: inst.selectionSet,
        resolve: (root, args, context, info) =>
          inst.resolve(root, args, context, info),
      };
    }

    return res;
  }
}
