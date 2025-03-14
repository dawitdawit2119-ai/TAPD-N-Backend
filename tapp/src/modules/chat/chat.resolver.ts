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
  Chat,
  ChatMessage,
  ChatMessageInput,
  GetChatUserIds,
  GetChatUserIdsQuery,
  GetUser,
  GetUserQuery,
} from "../../generated/graphql";
import { AddFieldToDelegatedRequest } from "../../lib/transforms/add_field_to_delegated_request";

@ResolverService(Chat)
export class ChatResolver {
  constructor(private notificationRepository: NotificationRepository) {}

  @Authorized()
  @Mutation((returns) => ChatMessage)
  async sendChatMessage(
    @Arg("data", (type) => ChatMessageInput) data: ChatMessageInput,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const chat: ChatMessage = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "sendChatMessage",
      args: { data },
      info,
      context,
      transforms: [
        {
          transformRequest: AddFieldToDelegatedRequest(
            context.centralSchema,
            "ChatMessage",
            "chatId"
          ),
        },
      ],
    });

    const chatId = chat.chatId;

    const userIds: GetChatUserIdsQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetChatUserIds,
      {
        chatId: chatId,
      },
      SYSTEM_ACCESS_HEADERS
    );

    const userData: GetUserQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUser,
      {
        id: context.auth.uid,
      },
      SYSTEM_ACCESS_HEADERS
    );

    await this.notificationRepository.send(
      {
        from: context.auth.uid,
        title: userData.user.username ?? "Usuario de Tapp",
        msg: data.message,
        notificationType: "CHAT_MESSAGE_NOTIFICATION",
      },
      userIds.chat.userIds.filter((val: string) => context.auth.uid !== val),
      context.token
    );

    return chat;
  }
}
