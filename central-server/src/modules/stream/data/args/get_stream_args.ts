import { ArgsType, Directive, Field, ID } from "type-graphql";

@ArgsType()
export class GetSteamArgs {
    /** @deprecated */
    @Directive(
        '@deprecated(reason: "Ya no se necesita este campo, no se tomara en cuenta")'
    )
    @Field((type) => ID, { nullable: false })
    userId?: string;

    @Field((type) => ID, { nullable: false })
    streamingId: string;
}
