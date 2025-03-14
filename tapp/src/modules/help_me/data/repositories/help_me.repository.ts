import { PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class HelpMeRepository {
  constructor(private prisma: PrismaClient) {}
}
