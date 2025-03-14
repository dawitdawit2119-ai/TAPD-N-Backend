import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class NearbyRepository {
  constructor(private prisma: PrismaClient) {}

  addManyToHistory(data: Prisma.NearbyHistoryCreateManyInput[]) {
    return this.prisma.nearbyHistory.createMany({
      data,
    });
  }
}
