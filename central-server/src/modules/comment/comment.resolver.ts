import { Comment } from "./data/models/comment";
import {
  Resolver,
  Query,
  Args,
  Mutation,
  Ctx,
  FieldResolver,
  Root,
  Arg,
  ID,
  Authorized,
  Int,
} from "type-graphql";
//import assert = require("assert"); -- comment by dev/d01
import assert from 'assert';
import { GetCommentArgs } from "./data/args/get_coment_args";
import { Report } from "../report/data/models/report";
import { GetReportArgs } from "../post/data/args/get_report_args";
import { NewCommentInput } from "./data/inputs/new_comment_input";
import { ToggleCommentReactionInput } from "./data/inputs/toggle_comment_reaction";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import { CommentRepository } from "./data/repositories/comment.repository";
import { ReportRepository } from "../report/data/repositories/report.repository";
import { UserRepository } from "../user/data/repositories/user.repository";
import { ResolverService } from "@tsed/typegraphql";

@ResolverService(Comment)
export class CommentResolver {
  constructor(
    private commentRepository: CommentRepository,
    private reportRepository: ReportRepository,
    private userRepository: UserRepository
  ) { }

  @Authorized()
  @Query((returns) => [Comment], { nullable: false })
  async comments(
    @Args((type) => GetCommentArgs)
    { userId, postId, first, last, take, skip }: GetCommentArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.commentRepository.getAllPaginated(skip, take, postId);
  }

  @Authorized()
  @Query((returns) => Comment, { nullable: false })
  async comment(
    @Arg("commentId", (type) => ID, { nullable: false }) commentId: string
  ) {
    return this.commentRepository.get(commentId);
  }

  @Authorized()
  @FieldResolver((returns) => [Report])
  async reports(
    @Root() comment: Comment,
    @Args((type) => GetReportArgs) args: GetReportArgs
  ) {
    return this.reportRepository.getAllPaginated(
      args.skip,
      args.take,
      comment.commentId
    );
  }

  @Authorized()
  @Mutation((returns) => Comment)
  async commentPost(
    @Arg("data", (type) => NewCommentInput) data: NewCommentInput,
    @Ctx() context: SocialStandardContext
  ) {
    const user = await this.userRepository.getWithoutValidation(context.auth.uid);

    return this.commentRepository.create(data.postId, {
      date: new Date(),
      message: data.message,
      User: {
        connect: {
          uid: context.auth.uid,
        },
      },
      username: user.username,
    });
  }

  @Authorized()
  @Mutation((returns) => Comment)
  async toggleLikeComment(
    @Arg("data", (type) => ToggleCommentReactionInput)
    { userId, commentId }: ToggleCommentReactionInput
  ) {
    return this.commentRepository.toggleLike(userId, commentId);
  }

  @Authorized()
  @Mutation((returns) => Comment)
  async toggleDislikeComment(
    @Arg("data", (type) => ToggleCommentReactionInput)
    { userId, commentId }: ToggleCommentReactionInput
  ) {
    return this.commentRepository.toggleDislike(userId, commentId);
  }

  @FieldResolver((returns) => Int)
  async reportCount(@Root() comment: Comment): Promise<number> {
    return this.reportRepository.count({
      refId: comment.commentId,
    });
  }
}
