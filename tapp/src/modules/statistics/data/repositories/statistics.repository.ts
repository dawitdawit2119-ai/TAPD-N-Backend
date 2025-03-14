import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";
import axios = require("axios");
import {
  generateDayId,
  nowSinceEpoch,
  nowSinceEpochInDays,
} from "../../../../utils";

@Injectable()
export class StatisticRepository {
  constructor(private prisma: PrismaClient) {}

  add(data: Prisma.DayStatisticCreateInput) {
    return this.prisma.dayStatistic.create({
      data,
    });
  }

  update(id: string, data: Prisma.DayStatisticUpdateInput) {
    return this.prisma.dayStatistic.update({
      where: {
        id,
      },
      data,
    });
  }

  updateCase(id: string, data: Prisma.IndividualCaseUpdateInput) {
    return this.prisma.individualCase.update({
      where: {
        id,
      },
      data,
    });
  }

  get(id: string) {
    return this.prisma.dayStatistic.findUnique({
      where: {
        id,
      },
    });
  }

  async getByCity(cityId: string, statId?: string) {
    const city = await this.city(cityId);

    return this.prisma.dayStatistic.findFirst({
      where: {
        cityId: city.id,
        statId,
      },
    });
  }

  getAll(since?: Date, cityId?: string) {
    return this.prisma.dayStatistic.findMany({
      where: {
        cityId,
        date: {
          gte: since,
        },
      },
    });
  }

  addCase(data: Prisma.IndividualCaseCreateInput) {
    return this.prisma.individualCase.create({
      data,
    });
  }

  cases(statId: string) {
    return this.prisma.individualCase.findMany({
      where: {
        dayStatisticStatId: statId,
      },
      orderBy: {
        date: "desc",
      },
    });
  }

  city(cityId: string) {
    return this.prisma.city.findUnique({
      where: {
        cityId,
      },
    });
  }

  updateCity(cityId: string, data: Prisma.CityCreateInput) {
    return this.prisma.city.upsert({
      create: {
        ...data,
      },
      update: {
        ...data,
      },
      where: {
        cityId,
      },
    });
  }

  async updateEmergencyStatistics(
    uid: string,
    sendedUsersId: string[],
    isHelpMe: boolean,
    lat: number,
    lng: number,
    extras?: any
  ): Promise<string> {
    const response = await axios.default.get(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    const cityId = `${response.data.continentCode}-${response.data.principalSubdivisionCode}-${response.data.city}-${response.data.locality}`;
    const statId = generateDayId();

    const currentHour = new Date().getHours();

    const city = await this.updateCity(cityId, {
      cityId,
      continentCode: response.data.continentCode,
      countryCode: response.data.countryCode,
      subdivisionCode: response.data.principalSubdivisionCode,
      country: response.data.countryName,
      subdivision: response.data.principalSubdivision,
      city: response.data.city,
      locality: response.data.locality,
    });

    let statistic = await this.getByCity(cityId, statId);

    if (statistic) {
      const emergencyCountByHour =
        statistic.emergencyByHour as Prisma.JsonObject;
      const receiverCountByHour =
        statistic.emergencyByHour as Prisma.JsonObject;

      if (emergencyCountByHour[currentHour])
        (emergencyCountByHour[currentHour] as number) += 1;
      else emergencyCountByHour[currentHour] = 1;

      if (receiverCountByHour[currentHour])
        (receiverCountByHour[currentHour] as number) += sendedUsersId.length;
      else receiverCountByHour[currentHour] = sendedUsersId.length;

      statistic = await this.update(statistic.id, {
        otherEmergenciesCount: {
          increment: !isHelpMe ? 1 : 0,
        },
        helpMeCount: {
          increment: isHelpMe ? 1 : 0,
        },
        emergencyCount: {
          increment: 1,
        },
        emergencyByHour: emergencyCountByHour,
        receiversByHour: receiverCountByHour,
      });
    } else {
      const emergencyByHour = {};
      const receiversByHour = {};

      for (let i = 0; i < 24; i++) {
        if (i === currentHour) {
          emergencyByHour[i.toString()] = 1;
          receiversByHour[i.toString()] = sendedUsersId.length;
        } else {
          emergencyByHour[i.toString()] = 0;
          receiversByHour[i.toString()] = 0;
        }
      }

      statistic = await this.add({
        otherEmergenciesCount: !isHelpMe ? 1 : 0,
        helpMeCount: isHelpMe ? 1 : 0,
        emergencyCount: 1,
        date: new Date(),
        emergencyByHour: emergencyByHour,
        receiversByHour: receiversByHour,
        statId: statId,
        City: {
          connect: {
            id: city.id,
          },
        },
      });
    }

    const iCase = await this.addCase({
      date: new Date(),
      User: {
        connect: {
          id: uid,
        },
      },
      receiversIds: sendedUsersId,
      isHelpMe: isHelpMe,
      extras: extras,
      DayStatistic: {
        connect: {
          id: statistic.id,
        },
      },
    });

    return iCase.id;
  }
}
