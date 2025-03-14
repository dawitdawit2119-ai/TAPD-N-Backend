import { delegateToSchema } from "@graphql-tools/delegate";
import { GraphQLResolveInfo } from "graphql";
import { TappContext } from "../../../../data/models/tapp_context";
import { QueryNearbyPostsArgs, User } from "../../../../generated/graphql";
import { GeoPoint } from "../../../nearby/data/models/geo_point";
import { UserRepository } from "../repositories/user.repository";
import { ILink } from "../../../../lib/links/data/models/i_link";
import { Link } from "../../../../lib/links/data/models/link.decorator";
import { NearbyPostsInput } from "../inputs/nearby_posts.input";

@Link("nearbyPosts", User)
export class NearbyPostsLink extends ILink<User> {
  constructor(private userRepository: UserRepository) {
    super();
  }

  selectionSet: string = "{ uid }";

  async resolve(
    root: User,
    args: NearbyPostsInput,
    context: TappContext,
    info: GraphQLResolveInfo
  ) {
    const { coordinates } = await this.userRepository.get(root.uid);

    if (!coordinates) {
      return [];
    }

    return await delegateToSchema({
      schema: context.centralSchema,
      operation: "query",
      fieldName: "nearbyPosts",
      args: <QueryNearbyPostsArgs>{
        ...args,
        coordinates: GeoPoint.fromGeoJSON(coordinates as any),
      },
      info,
      context,
    });
  }
}
