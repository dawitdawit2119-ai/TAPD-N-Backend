import { PrismaClient, Prisma } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { PaginationArgs } from "../../../../data/arguments/pagination.args";

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaClient) { }

  getWithoutValidation(uid?: string) {
    if (!uid) return undefined;

    return this.prisma.user.findUniqueOrThrow({
      where: {
        uid,
      },
    });
  }

  async get(me: string, uid: string) {
    if (((await this.getWithoutValidation(me))?.blockedIds ?? []).includes(uid))
      return undefined;

    return this.prisma.user.findUniqueOrThrow({
      where: {
        uid,
      },
    });
  }

  update(uid: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({
      where: {
        uid,
      },
      data,
    });
  }

  create(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({
      data,
    });
  }

  async getByEmail(me: string | undefined, email: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (
      !user ||
      ((await this.getWithoutValidation(me))?.blockedIds ?? []).includes(
        user.uid
      )
    )
      return undefined;

    return user;
  }

  async getAllPaginated(me: string, { skip, take }: PaginationArgs) {
    return this.prisma.user.findMany({
      where: {
        uid: {
          notIn: (await this.getWithoutValidation(me))?.blockedIds ?? [],
        },
      },
      skip,
      take,
    });
  }

  async getVerified(me: string) {
    return this.prisma.user.findMany({
      where: {
        uid: {
          notIn: (await this.getWithoutValidation(me))?.blockedIds ?? [],
        },
        verified: true,
      },
    });
  }

  async getUniversal(me?: string) {
    return this.prisma.user.findMany({
      where: {
        uid: {
          notIn: (await this.getWithoutValidation(me))?.blockedIds ?? [],
        },
        universal: true,
      },
    });
  }

  async followers(me: string, uid: string) {
    return this.prisma.user.findMany({
      where: {
        uid: {
          notIn: (await this.getWithoutValidation(me))?.blockedIds ?? [],
        },
        followingIds: {
          has: uid,
        },
      },
    });
  }

  async getAllIn(me: string | undefined, ids: string[]) {
    const blocked =
      me != null ? (await this.getWithoutValidation(me))?.blockedIds ?? [] : [];

    return this.prisma.user.findMany({
      where: {
        uid: {
          in: ids.filter((it) => !blocked.includes(it)),
        },
      },
    });
  }

  async block(uid: string, uidToBlock: string) {
    const user = await this.getWithoutValidation(uid);

    if (user.blockedIds.includes(uidToBlock)) return user;

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        blockedIds: {
          push: uidToBlock,
        },
      },
    });
  }

  async unblock(uid: string, uidToUnblock: string) {
    const user = await this.getWithoutValidation(uid);

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        blockedIds: {
          set: user.blockedIds.filter((it) => it !== uidToUnblock),
        },
      },
    });
  }

  async addToTrustList(uid: string, emailOrUsername: string) {
    const find = await this.prisma.user.findFirstOrThrow({
      where: {
        OR: [
          {
            username: emailOrUsername,
          },
          {
            email: emailOrUsername,
          },
        ],
      },
    });
    const user = await this.getWithoutValidation(uid);

    if (user.trustListIds.includes(find.uid)) return user;

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        trustListIds: {
          push: find.uid,
        },
      },
    });
  }

  async removeFromTrustList(uid: string, uidToRemove: string) {
    const user = await this.getWithoutValidation(uid);

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        trustListIds: {
          set: user.trustListIds.filter((it) => it !== uidToRemove),
        },
      },
    });
  }

  async usernameExists(username: string): Promise<Boolean> {
    return (
      (await this.prisma.user.count({
        where: {
          username,
        },
      })) > 0
    );
  }

  async follow(uid: string, uidToFollow: string) {
    const user = await this.getWithoutValidation(uid);

    if (user.followingIds.includes(uidToFollow)) return user;

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        followingIds: {
          push: uidToFollow,
        },
      },
    });
  }

  async unfollow(uid: string, uidToUnfollow: string) {
    const user = await this.getWithoutValidation(uid);

    return this.prisma.user.update({
      where: {
        uid,
      },
      data: {
        followingIds: {
          set: user.followingIds.filter((it) => it !== uidToUnfollow),
        },
      },
    });
  }

  delete(uid: string) {
    console.log("uid", uid)
    return this.prisma.user.delete({
      where: {
        uid,
      },
    });
  }

  followerCount(uid: string) {
    return this.prisma.user.count({
      where: {
        followingIds: {
          has: uid,
        },
      },
    });
  }
}
