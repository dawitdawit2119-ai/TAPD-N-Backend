import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";
import admin = require("firebase-admin");
import { APPS } from "../../../../constants";

@Injectable()
export class NotificationRepository {
  constructor(private prisma: PrismaClient) {}

  getAll(skip: number, take: number, userId?: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
      },
      skip,
      take,
      orderBy: {
        date: "desc",
      },
    });
  }

  async create(
    userId: string,
    data: Prisma.NotificationCreateWithoutUserInput
  ) {
    return await this.prisma.notification.create({
      data: {
        ...data,
        User: {
          connect: {
            uid: userId,
          },
        },
      },
    });
  }

  async send(
    data: any,
    userIDs: string[],
    priority: "normal" | "high" = "normal"
  ) {
    console.log("Sending notification", data, userIDs);

    const latestUserTokens = await this.prisma.messagingToken.findMany({
      where: {
        userId: {
          in: userIDs,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      distinct: ["userId"],
      select: {
        token: true,
      },
    });

    const tokens = latestUserTokens
      ?.filter((user) => !!user?.token)
      ?.map((user) => user.token);

    console.log("tokens", tokens);

    for (const user of userIDs) {
      const msg = data.msg ?? "";
      const title = data.title ?? "";
      const extras = data.extras;
      const notificationType = data.notificationType;

      await this.create(user, {
        msg,
        title,
        extras,
        notificationType,
      });
    }

    if (tokens?.length > 0) {
      console.log("BODY:", {
        tokens: tokens,
        notification: {
          title: data.title,
          body: data.msg,
        },
        data: data.extras,
        android: { priority },
      });

      APPS[0]
        .messaging()
        .sendEachForMulticast({
          tokens: tokens,
          notification: {
            title: data.title,
            body: data.msg,
          },
          data: data.extras,
          android: { priority },
        })
        .then((res) => {
          console.log("Response: ", JSON.stringify(res));
          console.log(`Sent to ${res.successCount}`);
        })
        .catch((err) => {
          console.log("Error: ", err);
        });
    }
  }
}
