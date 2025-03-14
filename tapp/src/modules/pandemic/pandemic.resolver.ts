import { StatisticRepository } from "./../statistics/data/repositories/statistics.repository";
import { GraphQLResolveInfo } from "graphql";
import {
  GetNotificationTranslation,
  GetUserNotificationInfo,
  GetUserNotificationInfoQuery,
  User,
} from "../../generated/graphql";
import { TappContext } from "../../data/models/tapp_context";
import { Mutation, Arg, ID, Ctx, Info } from "type-graphql";
import { request, gql } from "graphql-request";
import admin = require("firebase-admin");
import { nowSinceEpoch } from "../../utils";
import { ConfirmInfectionInput } from "./data/models/pandemic";
import {
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";
import { NotificationRepository } from "../../data/repositories/notification";
import { ResolverService } from "@tsed/typegraphql";
import { delegateToSchema } from "@graphql-tools/delegate";
import { UserRepository } from "../user/data/repositories/user.repository";
import { GeoPoint } from "../nearby/data/models/geo_point";

@ResolverService()
export class PandemicResolver {
  constructor(
    private userRepository: UserRepository,
    private notificationRepository: NotificationRepository,
    private statisticRepository: StatisticRepository
  ) {}

  @Mutation((returns) => User)
  async confirmSymptoms(
    @Arg("userId", (type) => ID, {
      nullable: true,
      description: "Ya no es necesario este campo",
    })
    userId: string,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    await this.userRepository.update(context.auth.uid, {
      symptomsTime: new Date(),
    });

    return delegateToSchema({
      operation: "query",
      operationName: "user",
      info,
      schema: context.centralSchema,
      args: {
        id: context.auth.uid,
      },
    });
  }

  @Mutation((returns) => ID)
  async confirmInfection(
    @Arg("data", (type) => ConfirmInfectionInput)
    { userId, detectionDays, detectionRadius }: ConfirmInfectionInput,
    @Ctx() context: TappContext
  ) {
    const user = await this.userRepository.get(context.auth.uid);
    const startDetectionDate = new Date(
      user.symptomsTime.getTime() - detectionDays * 86400000
    );

    const users = await this.userRepository.history(
      detectionDays > 0 ? startDetectionDate : new Date(Date.now() - 86_400_000)
    );

    const userData: GetUserNotificationInfoQuery = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUserNotificationInfo,
      {
        userId: userId,
      },
      SYSTEM_ACCESS_HEADERS
    );

    const notificationData = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetNotificationTranslation,
      {
        locale: userData.user.language,
        title: "notification_title_covid_19",
        desc: "notification_body_covid_19",
      },
      SYSTEM_ACCESS_HEADERS
    );

    const sendUsersId: Array<string> = [];
    users.forEach((doc) => {
      if (
        doc.distance <= detectionRadius &&
        !sendUsersId.includes(doc.id) &&
        doc.id !== userId
      ) {
        sendUsersId.push(doc.id);
      }
    });

    await this.notificationRepository.send(
      {
        from: "",
        title: notificationData.title.translation,
        msg: notificationData.body.translation,
        notificationType: "INFECTION_NOTIFICATION",
      },
      sendUsersId,
      context.token
    );

    const coordinates = GeoPoint.fromGeoJSON(user.coordinates as any);

    return this.statisticRepository.updateEmergencyStatistics(
      userId,
      sendUsersId,
      false,
      coordinates?.latitude ?? 0,
      coordinates?.longitude ?? 0
    );
  }
}
