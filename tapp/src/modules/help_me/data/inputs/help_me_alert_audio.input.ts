import { InputType, Field, ID } from "type-graphql";
import { GraphQLUpload, FileUpload } from "graphql-upload";

@InputType()
export class HelpMeAlertAudioInput {
  @Field((type) => ID, { name: "reference" })
  caseId: string;

  @Field((type) => GraphQLUpload)
  file: FileUpload;
}
