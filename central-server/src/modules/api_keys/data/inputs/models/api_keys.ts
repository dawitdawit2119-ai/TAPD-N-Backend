import { ApiKey as ApiKeyModel } from "@prisma/client";
import {
    ObjectType,
    Field,
    ID,
} from "type-graphql";
import { DateTimeResolver } from "graphql-scalars";

@ObjectType({ description: "Modelo de clave de API" })
export class ApiKey implements ApiKeyModel {
    @Field((type) => ID)
    id: string;

    @Field((type) => String)
    key: string;

    @Field((type) => ID)
    userId: string;

    @Field((type) => DateTimeResolver)
    createdAt: Date

    @Field((type) => DateTimeResolver)
    expiresAt: Date
}