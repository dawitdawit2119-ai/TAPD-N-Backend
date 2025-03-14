import { InputType, Float, Field, ID, Directive } from "type-graphql";

@InputType()
export class ConfirmInfectionInput {
  @Field((type) => Float)
  detectionRadius: number;

  @Field((type) => Float)
  detectionDays: number;

  /** @deprecated */
  @Directive(
    '@deprecated(reason: "Ya no se necesita este campo, no se tomara en cuenta")'
  )
  @Field((type) => ID, { nullable: true })
  userId: string;
}
