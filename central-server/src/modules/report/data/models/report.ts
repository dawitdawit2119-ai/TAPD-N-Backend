import { ObjectType, Field, ID } from "type-graphql";


@ObjectType({ description: "Modelo de las traducciones" })
export class Report{
    @Field(type => ID)
    reportId: string;

    @Field(type => ID, {nullable: true})
    refId?: string;

    @Field(type => String)
    type: string;

    @Field(type => String)
    reason: string;
}