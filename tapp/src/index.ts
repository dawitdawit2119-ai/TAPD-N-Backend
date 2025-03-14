import { InjectorService, registerProvider } from "@tsed/di";
import { $log } from "@tsed/common";
import { PlatformExpress } from "@tsed/platform-express";
import "reflect-metadata";
import { Server } from "./server";
import { authChecker } from "./config/auth_checker";
import { ContextFactory } from "./config/context_factory";
import { ApolloServer, ExpressContext } from "apollo-server-express";
import { PubSub } from "graphql-subscriptions";
import { IS_PRODUCTION } from "./constants";
import { wrapSchema, introspectSchema } from "@graphql-tools/wrap";
import { mergeSchemas } from "@graphql-tools/schema";
import { buildSchema } from "type-graphql";
import { centralServerExecutor } from "./config/central_server_executor";
import * as modules from "./modules";
import { LinkProvider } from "./lib/links/data/models/link.provider";
import link_schema from "./link_schema";
import { GraphQLError, GraphQLSchema } from "graphql";

const pubsub = new PubSub();

registerProvider({
  provide: PubSub,
  useValue: pubsub,
});

async function bootstrap() {
  try {
    if (IS_PRODUCTION) {
      $log.info("Start server...");
      $log.info("Starting 30 second delay...");
      for (let i = 30; i >= 0; i--) {
        $log.info(`${i}s. left`);
        await new Promise((res) => setTimeout(() => res(0), 1000));
      }
      $log.info("Delay finished...");
    }

    const injector = new InjectorService();
    await injector.loadAsync();

    const linkProvider = new LinkProvider();

    let centralSchema: GraphQLSchema;

    while (!centralSchema) {
      try {
        centralSchema = wrapSchema({
          schema: await introspectSchema(centralServerExecutor),
          executor: centralServerExecutor,
        });
      } catch (e) {
        $log.info("Waiting for central server...");
        await new Promise((res) => setTimeout(() => res({}), 5000));
      }
    }

    const localSchema = await buildSchema({
      resolvers: Object.values(modules) as any,
      authChecker: authChecker,
      container: {
        get(someClass, resolverData) {
          return injector.get(someClass) ?? injector.invoke(someClass);
        },
      },
    });

    const stitchedSchema = mergeSchemas({
      schemas: [centralSchema, localSchema], //Importante tener el local al final para los intermediarios
      resolvers: linkProvider.build(),
      typeDefs: link_schema,
    });

    registerProvider({
      provide: "CentralSchema",
      useValue: centralSchema,
    });

    registerProvider({
      provide: "LocalSchema",
      useValue: localSchema,
    });

    const platform = await PlatformExpress.bootstrap(Server, {
      typegraphql: {
        default: {
          path: "/graphql",
          server: (config) =>
            new ApolloServer({
              ...config,
              schema: stitchedSchema,
              introspection: !IS_PRODUCTION,
            }) as any,
          buildSchemaOptions: {
            dateScalarMode: "timestamp",
            pubSub: pubsub,
            authChecker,
          },
          context: (expressContext: ExpressContext) =>
            ContextFactory.createFromHTTP(
              expressContext.req as any,
              localSchema,
              centralSchema
            ),
          formatError: (err: GraphQLError) => {
            $log.error(
              err.message,
              err.path,
              err.extensions?.exception?.stacktrace
            );
            return err;
          },
        },
      },
    });
    await platform.listen();
    $log.info("Server initialized");
  } catch (er) {
    $log.error(er);
  }
}

bootstrap();
