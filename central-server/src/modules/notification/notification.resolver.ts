import { NotificationRepository } from "./data/repositories/notification.repository";
import { Notification } from "./data/models/notification";
import { Query, Args, Mutation, Arg } from "type-graphql";
//import assert = require("assert"); -- comment by dev/d01
import assert from 'assert';
import { GetNotificationArgs } from "./data/args/get_notification_args";
import { NewNotificationInput } from "./data/inputs/new_notification_input";
import BelongsTo from "../../decorators/belongs_to";
import { ResolverService } from "@tsed/typegraphql";

@ResolverService(Notification)
export class NotificationResolver {
  constructor(private notificationRepository: NotificationRepository) { }

  @BelongsTo("userId")
  @Query((returns) => [Notification], { nullable: false })
  async notifications(
    @Args((type) => GetNotificationArgs)
    { userId, first, last, take, skip }: GetNotificationArgs
  ) {

    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.notificationRepository.getAll(skip, take, userId);
  }

  @BelongsTo("data", "userId")
  @Mutation((returns) => Notification)
  async saveNotification(
    @Arg("data", (type) => NewNotificationInput)
    { userId, from, ...data }: NewNotificationInput
  ) {
    return this.notificationRepository.create(userId, {
      ...data,
      From: from
        ? {
          connect: {
            uid: from,
          },
        }
        : undefined,
    });
  }
}
