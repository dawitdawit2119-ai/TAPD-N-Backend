import { StatisticRepository } from "./data/repositories/statistics.repository";
import { ResolverService } from "@tsed/typegraphql";
import { Query, Arg, Int, FieldResolver, Root, ID } from "type-graphql";
import { DayStatistic } from "./data/models/day_statistic";
import { IndividualCase } from "./data/models/individual_case";

@ResolverService(DayStatistic)
export class StatisticsResolver {
  constructor(private statisticRepository: StatisticRepository) {}

  @Query((returns) => [DayStatistic])
  async statistics(@Arg("days", (type) => Int) days: number) {
    return this.statisticRepository.getAll(
      new Date(Date.now() - days * 86_400_000)
    );
  }

  @Query((returns) => [DayStatistic])
  async statisticsByCity(
    @Arg("days", (type) => Int) days: number,
    @Arg("cityId", (type) => ID) cityId: string
  ) {
    return this.statisticRepository.getAll(
      new Date(Date.now() - days * 86_400_000),
      cityId
    );
  }

  @FieldResolver((returns) => [IndividualCase])
  async individualCases(@Root() statistic: DayStatistic) {
    return this.statisticRepository.cases(statistic.statId);
  }
}
