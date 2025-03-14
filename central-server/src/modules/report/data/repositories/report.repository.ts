import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class ReportRepository {
  constructor(private prismaClient: PrismaClient) {}

  add(data: Prisma.ReportCreateInput) {
    return this.prismaClient.report.create({
      data,
    });
  }

  count(filter: Prisma.ReportWhereInput) {
    return this.prismaClient.report.count({
      where: filter,
    });
  }

  get(id: string) {
    return this.prismaClient.report.findUnique({
      where: {
        reportId: id,
      },
    });
  }

  getAllPaginated(skip: number, take: number, refId?: string) {
    return this.prismaClient.report.findMany({
      where: {
        refId,
      },
      skip,
      take,
    });
  }
}
