import { Field, ArgsType, Int } from "type-graphql";

@ArgsType()
export class GetUserNotificationArgs {
    @Field(type => Int, { nullable: true })
    skip?: number;

    @Field(type => Int, { nullable: true })
    take?: number;

    @Field(type => Int, { nullable: true })
    first?: number;

    @Field(type => Int, { nullable: true })
    last?: number;
}