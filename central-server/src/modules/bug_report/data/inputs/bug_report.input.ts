import { Field, InputType } from "type-graphql";
import { Base64Content } from "../../../../data/models/base64_content";
import { BugReport } from "../models/bug_report";

@InputType()
export class BugReportInput {
  @Field((type) => String)
  description: string;

  @Field((type) => [Base64Content])
  picturesBase64: Base64Content[];
}
