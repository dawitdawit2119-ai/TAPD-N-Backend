import { Directive, Field, ID, InputType } from "type-graphql";

@InputType()
export class TogglePostReactionInput {
  @Field((type) => ID)
  postId: string;

  /** @deprecated */
  @Directive(
    '@deprecated(reason: "Ya no se necesita este campo, no se tomara en cuenta")'
  )
  @Field((type) => ID, { nullable: true })
  userId: string;
}
