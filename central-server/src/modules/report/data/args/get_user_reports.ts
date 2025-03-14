import { ArgsType, Field, ID, Int } from "type-graphql";

@ArgsType()
export class GetUserReportArgs {
    @Field(type => ID)
    userId: string;

    @Field(type => Int, { nullable: true })
    skip?: number;

    @Field(type => Int, { nullable: true })
    take?: number;

    @Field(type => Int, { nullable: true })
    first?: number;

    @Field(type => Int, { nullable: true })
    last?: number;
}