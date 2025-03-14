import { delegateToSchema } from "@graphql-tools/delegate";
import { ResolverService } from "@tsed/typegraphql";
import { GraphQLResolveInfo } from "graphql";
import request from "graphql-request";
import { Arg, Authorized, Ctx, Info, Mutation } from "type-graphql";
import {
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";
import { TappContext } from "../../data/models/tapp_context";
import { NotificationRepository } from "../../data/repositories/notification";
import {
  Comment,
  GetPostUser,
  GetPostUserQuery,
  NewCommentInput,
} from "../../generated/graphql";

@ResolverService(Comment)
export class CommentResolver {
  constructor(private notificationRepository: NotificationRepository) {}

  @Authorized()
  @Mutation((returns) => Comment)
  async commentPost(
    @Arg("data", (type) => NewCommentInput) data: NewCommentInput,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const comment = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "commentPost",
      info,
      context,
    });

    const postData: GetPostUserQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetPostUser,
      {
        postId: data.postId,
      },
      SYSTEM_ACCESS_HEADERS
    );

    await this.notificationRepository.send(
      {
        from: context.auth.uid,
        title: "Alguien ha comentado tu publicación",
        msg: data.message,
        notificationType: "POST_COMMENT",
        extras: {
          postId: data.postId,
        },
      },
      [postData.post.userId],
      context.token
    );

    return comment;
  }
}
