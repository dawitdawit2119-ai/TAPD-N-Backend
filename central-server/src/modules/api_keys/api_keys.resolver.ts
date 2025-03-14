import {
    Query,
    Arg,
    Mutation,
    Authorized,
} from "type-graphql";
import { ResolverService } from "@tsed/typegraphql";
import { ApiKey } from "./data/inputs/models/api_keys";
import { apiKeysRepository } from "./data/inputs/models/repositories/api_keys.repositories";
import { AuthRole } from "@prisma/client";

@ResolverService(ApiKey)
export class ApiKeysResolver {
    constructor(private apiKeysService: apiKeysRepository) { }

    @Authorized(AuthRole.ADMIN)
    @Query(returns => [ApiKey])
    async getApiKeys() {
        return this.apiKeysService.getApiKeys();
    }

    @Authorized(AuthRole.ADMIN)
    @Query(returns => ApiKey, { nullable: true })
    async getApiKey(@Arg("userId") userId: string) {
        return this.apiKeysService.getApiKey(userId);
    }

    @Authorized(AuthRole.ADMIN)
    @Mutation(returns => ApiKey)
    async generateApiKey(@Arg("userId") userId: string) {
        return this.apiKeysService.generateApiKey(userId);
    }

    @Authorized(AuthRole.ADMIN)
    @Mutation(returns => ApiKey)
    async deleteApiKey(@Arg("id") id: string) {
        return this.apiKeysService.deleteApiKey(id);
    }
}