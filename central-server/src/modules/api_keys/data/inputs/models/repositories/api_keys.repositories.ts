import { PrismaClient, ApiKey, PrismaPromise } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { hashKey, generateKey } from "../../../../../../utils";

@Injectable()
export class apiKeysRepository {
    constructor(private prisma: PrismaClient) { }

    getApiKeys() {
        return this.prisma.apiKey.findMany();
    }

    getApiKey(userId: string) {
        return this.prisma.apiKey.findFirst({
            where: {
                userId
            },
        });
    }

    generateApiKey(userId: string) {
        const key = generateKey();
        const hashedKey = hashKey(key);

        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + 1);

        return this.prisma.apiKey.create({
            data: {
                key: hashedKey,
                userId,
                createdAt: new Date(),
                expiresAt,
            },
        });
    }

    deleteApiKey(id: string) {
        return this.prisma.apiKey.delete({
            where: {
                id,
            },
        });
    }
}