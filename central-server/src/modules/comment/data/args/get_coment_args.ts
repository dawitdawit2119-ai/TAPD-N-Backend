import { ArgsType, Directive, Field, ID, Int } from "type-graphql";

@ArgsType()
export class GetCommentArgs {
  /** @deprecated */
  @Directive(
    '@deprecated(reason: "Ya no se necesita este campo, no se tomara en cuenta")'
  )
  @Field((type) => ID, { nullable: false })
  userId?: string;

  @Field((type) => ID, { nullable: false })
  postId: string;

  @Field((type) => Int, { nullable: true })
  skip?: number;

  @Field((type) => Int, { nullable: true })
  take?: number;

  @Field((type) => Int, { nullable: true })
  first?: number;

  @Field((type) => Int, { nullable: true })
  last?: number;
}
