import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { GeoPoint } from "../../post/data/models/geo_point";
import { removeOidsRecursive } from "../../../utils";
// import { GeoPoint } from "../../../../../tapp/src/modules/nearby/data/models/geo_point";
// import { removeOidsRecursive } from "../../../../../tapp/src/utils";
// import { User } from "../../user/data/models/user";

@Injectable()
export class StreamRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.PostCreateInput) {
    return this.prisma.post.create({
      data,
    });
  }

  update(data) {
    const { postId } = data;
    return this.prisma.post.update({
      where: {
        postId,
      },
      data: {
        isStreamLive: false,
      },
    });
  }

  async near(
    point: GeoPoint,
    userId: string,
    radiusInMeters: number,
    skip?: number,
    take?: number
  ) {
    return this.prisma.user
      .findRaw({
        filter: {
          coordinates: {
            $near: {
              $geometry: GeoPoint.toGeoJSON(point),
              $maxDistance: radiusInMeters,
              $minDistance: 0,
            },
          },
        },
        options: {
          sort: {
            date: -1,
          },
          limit: take,
          skip,
        },
      })
      .then((res) => res as unknown as Prisma.JsonObject[])
      .then((res) => res.map((it) => removeOidsRecursive(it)))
      .then(
        (res) =>
          res.map((it) => ({
            ...it,
            id: it._id,
          })) as any
      );
  }

  fetchStreamDetails(data) {
    const { streamingID } = data;
    return this.prisma.post.findFirst({
      where: {
        streamingID,
      },
    });
  }
}
