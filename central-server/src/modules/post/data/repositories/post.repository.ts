import { GeoPoint } from "./../models/geo_point";
import { Post, Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { removeOidsRecursive } from "../../../../utils";

@Injectable()
export class PostRepository {
  constructor(private prisma: PrismaClient) { }

  get(postId: string) {
    return this.prisma.post.findUnique({
      where: {
        postId,
      },
    });
  }

  create(data: Prisma.PostCreateInput) {
    return this.prisma.post.create({
      data,
    });
  }

  async toggleLike(userId: string, postId: string) {
    const post = await this.get(postId);

    if (post.likes.includes(userId)) {
      return this.update(postId, {
        likes: {
          set: post.likes.filter((it) => it !== userId),
        },
      });
    } else {
      return this.update(postId, {
        likes: {
          push: userId,
        },
      });
    }
  }

  async toggleDislike(userId: string, postId: string) {
    const post = await this.get(postId);

    if (post.dislikes.includes(userId)) {
      return this.update(postId, {
        dislikes: {
          set: post.dislikes.filter((it) => it !== userId),
        },
      });
    } else {
      return this.update(postId, {
        dislikes: {
          push: userId,
        },
      });
    }
  }

  async delete(postId: string) {
    return this.prisma.comment
      .deleteMany({
        where: {
          postId,
        },
      })
      .then((res) =>
        this.prisma.post.delete({
          where: {
            postId,
          },
        })
      );
  }

  update(id: string, data: Prisma.PostUpdateInput) {
    return this.prisma.post.update({
      where: {
        postId: id,
      },
      data,
    });
  }

  getAllPaginated(skip: number, take: number, userId?: string) {
    return this.prisma.post.findMany({
      skip,
      take,
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
    });
  }

  async near(
    point: GeoPoint,
    radiusInMeters: number,
    limit?: number
  ): Promise<Post[]> {
    return this.prisma.post
      .findRaw({
        filter: {
          coordinates: {
            $near: {
              $geometry: GeoPoint.toGeoJSON(point),
              $maxDistance: radiusInMeters,
              $minDistance: 10,
            },
          },
        },
        options: {
          sort: {
            date: -1,
          },
          limit,
        },
      })
      .then((res) => res as unknown as Prisma.JsonArray)
      .then((res) =>
        res.map((it: Prisma.JsonObject) => removeOidsRecursive(it))
      )
      .then((res) =>
        res.map((it) => ({
          ...it,
          postId: it._id,
        }))
      );
  }
}
