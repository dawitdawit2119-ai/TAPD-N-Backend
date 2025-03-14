import { PrismaClient, Prisma, Apps } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class MessagingTokenRepository {
  constructor(private prisma: PrismaClient) { }

  get(userId: string, app: Apps) {
    return this.prisma.messagingToken.findFirst({
      where: {
        userId,
        app,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async add(userId: string, data: Prisma.MessagingTokenCreateWithoutUserInput) {
    const existentToken = await this.prisma.messagingToken.findFirst({
      where: {
        userId,
        token: data.token,
        app: data.app,
      },
    });

    if (existentToken) return existentToken;

    return this.prisma.messagingToken.create({
      data: {
        userId,
        ...data,
      },
    });
  }
}
