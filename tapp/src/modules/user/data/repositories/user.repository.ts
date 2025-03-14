import { Prisma, PrismaClient, User } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { removeOidsRecursive } from "../../../../utils";
import { GeoPoint } from "../../../nearby/data/models/geo_point";

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaClient) {}

  update(id: string, data: Prisma.UserCreateInput) {
    return this.prisma.user.upsert({
      create: {
        ...data,
        id,
      },
      update: data,
      where: {
        id,
      },
    });
  }

  get(id: string) {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  delete(id: string) {
    return this.prisma.user.delete({
      where: {
        id,
      },
    });
  }

  history(since: Date) {
    return this.prisma.nearbyHistory.findMany({
      where: {
        time: {
          gte: since,
        },
      },
      orderBy: {
        time: "desc",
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
      .then((res) =>
        res
          .map<User>((it) => ({
            ...it,
            id: it._id,
            symptomsTime: it.symptomsTime
              ? new Date(it.symptomsTime as string)
              : undefined,
          }))
          // .filter((it) => it.id !== userId)
      );
  }
}
