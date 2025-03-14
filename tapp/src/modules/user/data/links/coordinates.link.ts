import { delegateToSchema } from "@graphql-tools/delegate";
import { GraphQLResolveInfo } from "graphql";
import { TappContext } from "../../../../data/models/tapp_context";
import { User } from "../../../../generated/graphql";
import { ILink } from "../../../../lib/links/data/models/i_link";
import { Link } from "../../../../lib/links/data/models/link.decorator";

@Link("coordinates", User)
export class CoordinatesLink extends ILink<User> {
  selectionSet: string = "{ uid }";

  async resolve(
    root: User,
    args: any,
    context: TappContext,
    info: GraphQLResolveInfo
  ) {
    return await delegateToSchema({
      schema: context.localSchema,
      operation: "query",
      fieldName: "geolocation",
      args: {
        userId: root.uid,
      },
      info,
      context,
    });
  }
}
