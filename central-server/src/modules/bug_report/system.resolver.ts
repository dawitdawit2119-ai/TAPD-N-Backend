import { FileRepository } from "./../files/data/repositories/file.repository";
import { BugReportRepository } from "./data/repositories/bug_report.repository";
import { ResolverService } from "@tsed/typegraphql";
import {
  Arg,
  Args,
  Authorized,
  Ctx,
  FieldResolver,
  Mutation,
  Query,
  Root,
} from "type-graphql";
import { saveBase64File } from "../../utils";
import { BugReportInput } from "./data/inputs/bug_report.input";
import { BugReport } from "./data/models/bug_report";
import { FileData } from "../../data/models/file_data";
import { AuthRole } from "@prisma/client";
import { BasicPaginationInput } from "../../data/inputs/basic_pagination_input";
import { SocialStandardContext } from "../../data/models/social_standard_context";

@ResolverService(BugReport)
export class BugReportResolver {
  constructor(
    private bugReportRepository: BugReportRepository,
    private fileRepository: FileRepository
  ) {}

  @Query((type) => [BugReport])
  async bugReports(
    @Arg("pagination", (type) => BasicPaginationInput) { skip, take }: BasicPaginationInput
  ) {
    return this.bugReportRepository.findMany(skip, take);
  }

  @Authorized(AuthRole.CUSTOMER)
  @Mutation((returns) => BugReport)
  async sendBugReport(
    @Arg("data", (type) => BugReportInput)
    { description, picturesBase64 }: BugReportInput,
    @Ctx() context: SocialStandardContext
  ) {
    const uploadedFiles: Omit<FileData, "id">[] = [];

    for (const picture of picturesBase64) {
      uploadedFiles.push(await saveBase64File(picture, "/bug_reports"));
    }

    const files = await this.fileRepository.addMany(uploadedFiles);

    return this.bugReportRepository.add({
      description,
      app: context.app,
      pictureIds: files.map((it) => it.id),
    });
  }

  @FieldResolver((returns) => [FileData])
  pictures(@Root() report: BugReport) {
    return this.fileRepository.getAllIn(report.pictureIds);
  }
}
