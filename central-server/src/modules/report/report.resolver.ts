import {
  Resolver,
  Query,
  Args,
  Mutation,
  Arg,
  Ctx,
  Authorized,
} from "type-graphql";
//import assert = require("assert"); -- comment by dev/d01
import assert from 'assert'
import { Report } from "./data/models/report";
import { GetReportArgs } from "../post/data/args/get_report_args";
import { GetUserReportArgs } from "./data/args/get_user_reports";
import { GetPostReportArgs } from "../post/data/args/get_post_report_args";
import { NewReportInput } from "./data/inputs/new_report_input";
import { GetCommentReportArgs } from "./data/args/get_comment_report_args";
import { ReportReferences } from "@prisma/client";
import { ReportRepository } from "./data/repositories/report.repository";
import { ResolverService } from "@tsed/typegraphql";
import { PostRepository } from "../post/data/repositories/post.repository";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import { CommentRepository } from "../comment/data/repositories/comment.repository";

@ResolverService(Report)
export class ReportResolver {
  constructor(
    private reportRepository: ReportRepository,
    private postRepository: PostRepository,
    private commentRepository: CommentRepository
  ) { }

  @Query((returns) => [Report], { nullable: false })
  async reports(
    @Args((type) => GetReportArgs) { first, last, skip, take }: GetReportArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.reportRepository.getAllPaginated(skip, take);
  }

  @Query((returns) => [Report], { nullable: false })
  async userReports(
    @Args((type) => GetUserReportArgs)
    { userId, first, last, skip, take }: GetUserReportArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.reportRepository.getAllPaginated(skip, take, userId);
  }

  @Query((returns) => [Report], { nullable: false })
  async postReports(
    @Args((type) => GetPostReportArgs)
    { postId, first, last, skip, take }: GetPostReportArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.reportRepository.getAllPaginated(skip, take, postId);
  }

  @Query((returns) => [Report], { nullable: false })
  async commentReports(
    @Args((type) => GetCommentReportArgs)
    { commentId, first, last, skip, take }: GetCommentReportArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.reportRepository.getAllPaginated(skip, take, commentId);
  }

  @Authorized()
  @Mutation((returns) => Report)
  async reportUser(
    @Arg("data", (type) => NewReportInput) { docId, reason }: NewReportInput,
    @Ctx() context: SocialStandardContext
  ) {
    return this.reportRepository.add({
      reason,
      refId: docId,
      type: ReportReferences.user,
      From: {
        connect: {
          uid: context.auth.uid,
        },
      },
      BelongsTo: {
        connect: {
          uid: docId,
        },
      },
    });
  }

  @Authorized()
  @Mutation((returns) => Report)
  async reportPost(
    @Arg("data", (type) => NewReportInput) { docId, reason }: NewReportInput,
    @Ctx() context: SocialStandardContext
  ) {
    const post = await this.postRepository.get(docId);

    assert(!!post, "Not found");

    const report = this.reportRepository.add({
      reason,
      refId: docId,
      type: ReportReferences.post,
      From: {
        connect: {
          uid: context.auth.uid,
        },
      },
      BelongsTo: {
        connect: {
          uid: post.userId,
        },
      },
    });

    //TODO: Eliminar, solucion temporal
    if ((await this.reportRepository.count({ refId: docId })) >= 5) {
      await this.postRepository.delete(docId);
    }

    return report;
  }

  @Authorized()
  @Mutation((returns) => Report)
  async reportComment(
    @Arg("data", (type) => NewReportInput) { docId, reason }: NewReportInput,
    @Ctx() context: SocialStandardContext
  ) {
    const comment = await this.commentRepository.get(docId);

    assert(!!comment, "Not found");

    return this.reportRepository.add({
      reason,
      refId: docId,
      type: ReportReferences.comment,
      From: {
        connect: {
          uid: context.auth.uid,
        },
      },
      BelongsTo: {
        connect: {
          uid: comment.userId,
        },
      },
    });
  }
}
