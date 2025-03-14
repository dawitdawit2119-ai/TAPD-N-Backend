import { NearbyRepository } from "./data/repositories/nearby.repository";
import { UserRepository } from "../user/data/repositories/user.repository";
import {
  User,
  GetUserFollowing,
  GetUserFollowingQuery,
  GetUniversalUsersQuery,
  GetUniversalUsers,
  GeoPoint as GeoPointCentral,
} from "../../generated/graphql";
import { TappContext } from "../../data/models/tapp_context";
import { delegateToSchema } from "@graphql-tools/delegate";
import {
  Resolver,
  Query,
  Args,
  FieldResolver,
  Root,
  Ctx,
  Info,
  Authorized,
  Arg,
  Mutation,
  ID,
} from "type-graphql";
import assert = require("assert");
import request from "graphql-request";
import { GetNearbyDataArgs } from "./data/args/get_nearby_data_args";
import { NearbyData } from "./data/models/nearby_data";
import {
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";
import BelongsTo from "../../decorators/belongs_to";
import { UpdateGeolocationInput } from "./data/inputs/update_geolocation_input";
import { GeoPoint } from "./data/models/geo_point";
import { ResolverService } from "@tsed/typegraphql";
import { distanceTo } from "geolocation-utils";

@ResolverService(NearbyData)
export class NearbyUsersResolver {
  constructor(
    private userRepository: UserRepository,
    private nearbyRepository: NearbyRepository
  ) {}

  @BelongsTo("userId")
  @Query((returns) => [NearbyData])
  async nearbyUsers(
    @Args((type) => GetNearbyDataArgs)
    { radius, userId, skip, take, first, last, coordinates }: GetNearbyDataArgs,
    @Ctx() context: TappContext
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );
    assert(
      coordinates,
      "No se tiene la ubicación del usuario. Se debe llamar Mutation.updateGeolocation."
    );

    const users = await this.userRepository.near(
      new GeoPoint(coordinates.latitude, coordinates.longitude),
      context.auth.uid,
      radius,
      skip,
      take
    );

    const geoUsers: NearbyData[] = users.map((it) => ({
      userId: it.id,
      distance: distanceTo(
        coordinates,
        GeoPoint.fromGeoJSON(it.coordinates as any)
      ),
    }));

    if (userId && geoUsers.length > 0) {
      await this.nearbyRepository.addManyToHistory(geoUsers);
    }

    const universalUsers: GetUniversalUsersQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUniversalUsers,
      {},
      SYSTEM_ACCESS_HEADERS
    );

    const getUserFollowing: GetUserFollowingQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUserFollowing,
      {},
      {
        Authorization: `Bearer ${context.token}`,
      }
    );

    for (const universalUser of universalUsers.universalUsers) {
      if (!geoUsers.find((val) => val.userId === universalUser.uid)) {
        geoUsers.push({
          distance: 0,
          userId: universalUser.uid,
        });
      }
    }

    for (const followingUser of getUserFollowing.currentUser.followers) {
      if (!geoUsers.find((val) => val.userId === followingUser.uid)) {
        geoUsers.push({
          distance: 0,
          userId: followingUser.uid,
        });
      }
    }

    return geoUsers;
  }

  @Authorized()
  @FieldResolver((returns) => User, { nullable: true })
  async userInfo(
    @Root() nearbyData: NearbyData,
    @Ctx() context: TappContext,
    @Info() info: any
  ) {
    try {
      return await delegateToSchema({
        schema: context.centralSchema,
        operation: "query",
        fieldName: "user",
        args: {
          id: nearbyData.userId,
        },
        info,
        context,
      });
    } catch (e) {
      return undefined;
    }
  }

  @BelongsTo("userId")
  @Query((returns) => GeoPointCentral, { nullable: true })
  async geolocation(
    @Arg("userId", (type) => ID) userId: string
  ): Promise<GeoPoint | undefined> {
    const user = await this.userRepository.get(userId);

    if (user?.coordinates) {
      return GeoPoint.fromGeoJSON(user.coordinates as any);
    } else {
      return undefined;
    }
  }

  @Authorized()
  @Mutation((returns) => GeoPointCentral)
  async updateGeolocation(
    @Arg("data", (type) => UpdateGeolocationInput)
    { latitude, longitude }: UpdateGeolocationInput,
    @Ctx() context: TappContext
  ) {
    const res = await this.userRepository.update(context.auth.uid, {
      coordinates: GeoPoint.toGeoJSON(new GeoPoint(latitude, longitude)),
    });

    return GeoPoint.fromGeoJSON(res.coordinates as any);
  }
}
