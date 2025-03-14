import { ObjectType, Field, ID } from "type-graphql";


@ObjectType({ description: "Modelo de las traducciones" })
export class Translation{
    @Field(type => ID)
    id: string;

    @Field(type => String)
    original: string;

    @Field(type => String)
    translation: string;
}