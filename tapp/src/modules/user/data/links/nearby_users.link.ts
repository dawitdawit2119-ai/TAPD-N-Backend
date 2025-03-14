import { delegateToSchema } from "@graphql-tools/delegate";
import { GraphQLResolveInfo } from "graphql";
import { TappContext } from "../../../../data/models/tapp_context";
import { User } from "../../../../generated/graphql";
import { GetNearbyDataArgs } from "../../../nearby/data/args/get_nearby_data_args";
import { GeoPoint } from "../../../nearby/data/models/geo_point";
import { NearbyUsersInput } from "../inputs/nearby_users.input";
import { UserRepository } from "../repositories/user.repository";
import { ILink } from "../../../../lib/links/data/models/i_link";
import { Link } from "../../../../lib/links/data/models/link.decorator";

@Link("nearbyUsers", User)
export class NearbyUsersLink extends ILink<User> {
  constructor(private userRepository: UserRepository) {
    super();
  }

  selectionSet: string = "{ uid }";

  async resolve(
    root: User,
    args: NearbyUsersInput,
    context: TappContext,
    info: GraphQLResolveInfo
  ) {
    const user = await this.userRepository.get(root.uid);

    if (!user?.coordinates) {
      return [];
    }

    return delegateToSchema({
      schema: context.localSchema,
      operation: "query",
      fieldName: "nearbyUsers",
      args: {
        ...args,
        coordinates: GeoPoint.fromGeoJSON(user.coordinates as any),
        userId: context.auth.uid,
      } as GetNearbyDataArgs,
      info,
      context,
    });
  }
}
