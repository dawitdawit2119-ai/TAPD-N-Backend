import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class BugReportRepository {
  constructor(private prisma: PrismaClient) { }

  findMany(skip?: number, take?: number) {
    return this.prisma.bugReport.findMany({
      skip,
      take,
    });
  }

  add(data: Prisma.BugReportCreateInput) {
    return this.prisma.bugReport.create({
      data,
    });
  }
}
