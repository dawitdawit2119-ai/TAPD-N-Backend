import { StatisticRepository } from "./../statistics/data/repositories/statistics.repository";
import {
  GetUserNotificationInfo,
  GetNotificationTranslation,
  GetNearbyUsersSuperAttrs,
} from "../../generated/graphql";
import { TappContext } from "../../data/models/tapp_context";
import { Resolver, Mutation, Arg, Ctx, Authorized, ID } from "type-graphql";
import { request } from "graphql-request";
import { FileUpload } from "graphql-upload";
import randomstring = require("randomstring");
import path = require("path");
import admin = require("firebase-admin");
import {
  CENTRAL_SERVER_ENDPOINT,
  SYSTEM_ACCESS_HEADERS,
} from "../../constants";
import { HelpMeAlertInput } from "./data/inputs/help_me_alert.input";
import { HelpMeAlertAudioInput } from "./data/inputs/help_me_alert_audio.input";
import { UserRepository } from "../user/data/repositories/user.repository";
import { GeoPoint } from "../nearby/data/models/geo_point";
import { ResolverService } from "@tsed/typegraphql";
import { HelpMeAlertReach } from "./data/models/help_me_alert_reach";
import { NotificationRepository } from "../../data/repositories/notification";
import { NearbyData } from "../nearby/data/models/nearby_data";
import { User } from "@prisma/client";
import { distanceTo } from "geolocation-utils";
import { IndividualCase } from "../statistics/data/models/individual_case";

@ResolverService()
export class HelpMeResolver {
  constructor(
    private userRepository: UserRepository,
    private notificationRepository: NotificationRepository,
    private statisticRepository: StatisticRepository
  ) {}

  @Authorized()
  @Mutation((returns) => ID)
  async sendHelpMeAlert(
    @Arg("data", (type) => HelpMeAlertInput)
    { latitude, longitude, alertType, alertReach }: HelpMeAlertInput,
    @Ctx() context: TappContext
  ): Promise<string> {
    console.log(
      `Help Me in ${latitude} ${longitude} Reach ${alertReach} Type ${alertType}`
    );

    const users = await this.userRepository.near(
      new GeoPoint(latitude, longitude),
      context.auth.uid,
      1500 //1.5 kilometers
    );

    const nearbyUsers = users.map<NearbyData & { user: User }>((it) => ({
      user: it,
      userId: it.id,
      distance: distanceTo(it.coordinates as any, { latitude, longitude }),
    }));
    const globalUser = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetUserNotificationInfo,
      {
        userId: context.auth.uid,
      },
      SYSTEM_ACCESS_HEADERS
    );

    const notificationData = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetNotificationTranslation,
      {
        locale: globalUser.user.language ?? "en",
        title: `notification_title_help_me_${alertType}`,
        desc: "notification_body_help_me",
      },
      SYSTEM_ACCESS_HEADERS
    );

    const nearbyUsersData = await request(
      CENTRAL_SERVER_ENDPOINT,
      GetNearbyUsersSuperAttrs,
      {
        userIds: nearbyUsers.map<string>((val) => val.userId),
      },
      SYSTEM_ACCESS_HEADERS
    );

    console.log(JSON.stringify(nearbyUsersData, null, 2));

    const sendUsersId: string[] = [];

    nearbyUsersData.users.forEach((nearbyUser: any) => {
      if (nearbyUser.uid !== context.auth.uid) {
        sendUsersId.push(nearbyUser.uid);
      }
    });

    // nearbyUsersData.users.forEach((nearbyUser: any) => {
    //   const isSendToUserHeroEnable =
    //     ((nearbyUser.isOfficer ?? false) || (nearbyUser.isDirector ?? false)) &&
    //     (alertReach === HelpMeAlertReach.ALL ||
    //       alertReach === HelpMeAlertReach.AUTHORITIES);
    //   const isSendToNearbyUsersEnable =
    //     !(
    //       (nearbyUser.isOfficer ?? false) ||
    //       (nearbyUser.isDirector ?? false)
    //     ) &&
    //     (alertReach === HelpMeAlertReach.ALL ||
    //       alertReach === HelpMeAlertReach.NEARBY_USERS);

    // const maxRadius = isSendToUserHeroEnable
    //   ? 10000
    //   : isSendToNearbyUsersEnable
    //   ? 500
    //   : 0;
    //   const minRadius = isSendToUserHeroEnable ? 0 : 15;
    //   const nearbyUserData = nearbyUsers.find(
    //     (val) => nearbyUser.uid === val.userId
    //   );

    //   if (
    //     nearbyUserData.distance <= maxRadius &&
    //     nearbyUserData.distance >= minRadius &&
    //     !sendUsersId.includes(nearbyUser.uid) &&
    //     nearbyUserData.userId !== context.auth.uid
    //   ) {
    //     sendUsersId.push(nearbyUser.uid);
    //   }
    // });

    // const isSendToTrustListEnable =
    // alertReach === HelpMeAlertReach.ALL ||
    // alertReach === HelpMeAlertReach.TRUST_LIST;

    // if (isSendToTrustListEnable) {
    //   globalUser.user?.trustList?.forEach((userUid: string) => {
    //     if (!sendUsersId.includes(userUid) && userUid !== context.auth.uid) {
    //       sendUsersId.push(userUid);
    //     }
    //   });
    // }

    const extras = {
      latitude,
      longitude,
      phone: globalUser.user.phone,
      alertType: alertType,
    };

    console.log({ sendUsersId });

    await this.notificationRepository.send(
      {
        from: "",
        title: `${globalUser.user.name}: ${notificationData.title.translation}`,
        msg: notificationData.body.translation,
        notificationType: "HELP_ME_NOTIFICATION",
        extras: {
          lat: latitude,
          lng: longitude,
          phone: globalUser.user.phone,
          alertType: alertType,
        },
      },
      sendUsersId,
      context.token,
      "high"
    );

    return this.statisticRepository.updateEmergencyStatistics(
      context.auth.uid,
      sendUsersId,
      true,
      latitude,
      longitude,
      extras
    );
  }

  @Mutation((returns) => IndividualCase)
  async saveHelpMeAudio(
    @Arg("data", (type) => HelpMeAlertAudioInput)
    { caseId, file }: HelpMeAlertAudioInput
  ) {
    const audioUrl = await HelpMeResolver.saveFile(file, "helpMeAudios");

    return this.statisticRepository.updateCase(caseId, {
      audioUrl,
    });
  }

  static async saveFile(file: FileUpload, reference: string): Promise<string> {
    const newFileName = randomstring.generate(64);
    const fileBasename = path.parse(file.filename);
    const storageFilePath = path.join(
      reference,
      `${newFileName}${fileBasename.ext}`
    );

    return new Promise((resolve, reject) => {
      try {
        const uploadStream = admin
          .storage()
          .bucket()
          .file(storageFilePath)
          .createWriteStream();
        const readStream = file.createReadStream();

        readStream.pipe(uploadStream);

        uploadStream.on("finish", async () => {
          const signedUrl = (
            await admin
              .storage()
              .bucket()
              .file(storageFilePath)
              .getSignedUrl({
                action: "read",
                expires: `${new Date().getFullYear() + 50}-01-01`,
              })
          )[0];
          resolve(signedUrl);
        });
      } catch (e) {
        reject(e);
      }
    });
  }
}
