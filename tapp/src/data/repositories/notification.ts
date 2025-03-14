import { Injectable } from "@tsed/di";
import {
  GetMessagingTokens,
  SaveNotification,
  NewNotificationInput,
  GetMessagingTokensQuery,
} from "../../generated/graphql";
import admin = require("firebase-admin");
import { request } from "graphql-request";
import {
  ADMIN_CREDENTIALS,
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";

export interface NotificationData {
  from: string;
  notificationType: string;
  msg: string;
  title: string;
  extras?: any;
}

/**
 * Permite enviar notificaciones a usuarios por medio de Firebase Cloud Messaging
 * @author Ramiro Estrada García
 * @since 2020-03-03
 */
@Injectable()
export class NotificationRepository {
  // /** La información de la notificación a enviar */
  // private payload: admin.messaging.MessagingPayload = {};
  // /** Datos finales de la notificación */
  // private data: NotificationData;

  /**
   * Inicializa los datos de la notificación
   * @param data Datos para mandar la notificacion
   */
  private async getPayload(
    data: NotificationData
  ): Promise<admin.messaging.MessagingPayload> {
    const extrasObj = {};

    if (data.extras) {
      for (const entrie of Object.entries(data.extras)) {
        Object.assign(extrasObj, { [`${entrie[0]}`]: `${entrie[1]}` });
      }
    }

    return {
      notification: {
        title: data.title ?? "",
        body: data.msg ?? "",
        // badge: "1",
        // sound: "default",
        // clickAction: "FLUTTER_NOTIFICATION_CLICK",
      },
      data: {
        ...extrasObj,
        notificationType: data.notificationType,
      },
    };
  }

  /**
   * This is a TypeScript function that sends notifications to users with messaging tokens and saves
   * the notification data to the server.
   * @param {NotificationData} data - Notification data object containing the message, title, extras,
   * and notification type.
   * @param {string[]} userIds - An array of user IDs to whom the notification will be sent.
   * @param {string} authToken - The authentication token used to authorize the request to the server.
   * @param {string} [priority=normal] - The priority parameter is an optional parameter that specifies
   * the priority of the message being sent. It can be set to "normal" or "high". If not specified, it
   * defaults to "normal". The priority determines how quickly the message should be delivered to the
   * device. Messages with higher priority are delivered more
   */
  async send(
    data: NotificationData,
    userIds: string[],
    authToken: string,
    priority: "normal" | "high" = "normal"
  ) {
    const payload = await this.getPayload(data);
    const uids = userIds.filter((id) => !!id);
    console.log("Sending notification");

    const tokensData: GetMessagingTokensQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetMessagingTokens,
      {
        userIds: uids,
      },
      SYSTEM_ACCESS_HEADERS
    );

    const tokens = tokensData.users
      .filter((user) => !!user?.messagingToken)
      .map((user) => user.messagingToken);

    console.log(`Tokens retrieved ${tokens.length}`);

    for (const userId of uids) {
      const msg = data.msg ?? "";
      const title = data.title ?? "";
      const extras = data.extras;
      const notificationType = data.notificationType;

      if (notificationType) {
        console.log("Saving notification");

        request(
          CENTRAL_SERVER_ENDPOINT,
          SaveNotification,
          {
            data: <NewNotificationInput>{
              userId,
              msg,
              title,
              extras,
              notificationType,
            },
          },
          {
            Authorization: `Bearer ${
              authToken ?? ADMIN_CREDENTIALS.private_key.replace(/\n/g, "")
            }`,
          }
        )
          .then((_) => console.log("Notification saved"))
          .catch((e) => console.error(e));
      }
    }

    if (tokens.length > 0) {
      console.log("Sending notification to tokens", tokens);
      admin
        .messaging()
        .sendEachForMulticast({
          tokens: tokens,
          notification: payload?.notification,
          data: payload?.data,
          android: { priority },
        })
        .then((res) => {
          console.log("Response: ", JSON.stringify(res));
          console.log(`Sent to ${res.successCount}`);
        })
        .catch((err) => {
          console.log("Error: ", err);
        });
    } else {
      console.warn("No tokens provided");
    }
  }
}
