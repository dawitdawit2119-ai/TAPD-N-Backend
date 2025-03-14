import { PrismaClient, Prisma } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class ReviewRepository {
  constructor(private prisma: PrismaClient) {}

  add(userId: string, data: Prisma.ReviewCreateWithoutUserInput) {
    return this.prisma.review.create({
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
}
