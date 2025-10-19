import { ReportRepository } from "../report/data/repositories/report.repository";
import { MessagingTokenRepository } from "./data/repositories/messaging_token.repository";
import { PaginationArgs } from "../../data/arguments/pagination.args";
import { FileRepository } from "./../files/data/repositories/file.repository";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import {
  Query,
  Arg,
  FieldResolver,
  Root,
  Args,
  Mutation,
  Ctx,
  ID,
  Authorized,
  Int,
} from "type-graphql";
//import assert = require("assert");  -- comment by dev/d01
import assert from "assert";
import { saveBase64File, saveFile } from "../../lib/google_cloud/storage_utils";
import { User } from "./data/models/user";
import { GetUserPostArgs } from "../post/data/args/get_user_posts_args";
import { Post } from "../post/data/models/post";
import { Chat } from "../chat/data/models/chat";
import { Report } from "../report/data/models/report";
import { GetReportArgs } from "../post/data/args/get_report_args";
import { AddUserInput } from "./data/inputs/add_user_input";
import { UpdateUserInput } from "./data/inputs/update_user_input";
import { NewBlockedUserInput } from "./data/inputs/new_blocked_input";
import { UserTrustListInput } from "./data/inputs/user_trust_list_input";
import { UserReviewInput } from "./data/inputs/user_review_input";
import { Notification } from "../notification/data/models/notification";
import BelongsTo from "../../decorators/belongs_to";
import { FileData } from "../../data/models/file_data";
import { ResolverService } from "@tsed/typegraphql";
import { AuthRole } from "@prisma/client";
import { UserRepository } from "./data/repositories/user.repository";
import { PostRepository } from "../post/data/repositories/post.repository";
import { GetUserNotificationArgs } from "../notification/data/args/get_user_notification_args";
import { ChatRepository } from "../chat/data/repositories/chat.repository";
import { NotificationRepository } from "../notification/data/repositories/notification.repository";
import { Review } from "./data/models/review";
import { ReviewRepository } from "./data/repositories/review.repository";
import BelongsToOrNull from "../../decorators/belongs_to_or_null";

@ResolverService(User)
export class UserResolver {
  constructor(
    private userRepository: UserRepository,
    private fileRepository: FileRepository,
    private messagingTokenRepository: MessagingTokenRepository,
    private reportRepository: ReportRepository,
    private postRepository: PostRepository,
    private chatRepository: ChatRepository,
    private notificationRepository: NotificationRepository,
    private reviewRepository: ReviewRepository
  ) {}

  @Authorized()
  @Query((returns) => User, { nullable: false })
  async currentUser(@Ctx() context: SocialStandardContext): Promise<User> {
    return this.userRepository.getWithoutValidation(context.auth.uid);
  }

  @Authorized()
  @Query((returns) => User, { nullable: false })
  async user(
    @Arg("id", (type) => ID) id: string,
    @Ctx() context: SocialStandardContext
  ) {
    return this.userRepository.get(context?.auth?.uid, id);
  }

  @Authorized()
  @Query((returns) => [User], { nullable: false })
  async users(
    @Arg("only", (type) => [ID], { nullable: true }) only: string[],
    @Args((type) => PaginationArgs) pagination: PaginationArgs,
    @Ctx() context: SocialStandardContext
  ): Promise<User[]> {
    if (only) {
      return this.userRepository.getAllIn(context?.auth?.uid, only);
    }

    return this.userRepository.getAllPaginated(context?.auth?.uid, pagination);
  }

  @Authorized()
  @Query((returns) => [User], { nullable: false })
  async verifiedUsers(@Ctx() context: SocialStandardContext) {
    return this.userRepository.getVerified(context?.auth?.uid);
  }

  @Authorized()
  @Query((returns) => [User], { nullable: false })
  async universalUsers(@Ctx() context: SocialStandardContext) {
    return this.userRepository.getUniversal(context?.auth?.uid);
  }

  @BelongsTo("uid")
  @FieldResolver((returns) => [Notification])
  async notifications(
    @Root() user: User,
    @Args((type) => GetUserNotificationArgs)
    { first, last, take, skip }: GetUserNotificationArgs
  ) {
    return this.notificationRepository.getAll(skip, take, user.uid);
  }

  @Authorized()
  @FieldResolver((returns) => [Post])
  async posts(
    @Root() user: User,
    @Args((type) => GetUserPostArgs)
    { first, last, take, skip }: GetUserPostArgs
  ) {
    return this.postRepository.getAllPaginated(skip, take, user.uid);
  }

  @BelongsTo("uid")
  @FieldResolver((returns) => [Chat])
  async chats(@Root() user: User) {
    return this.chatRepository.getAll(user.uid);
  }

  @Authorized(AuthRole.ADMIN)
  @FieldResolver((returns) => [Report])
  async reports(
    @Root() user: User,
    @Args((type) => GetReportArgs) args: GetReportArgs
  ) {
    return this.reportRepository.getAllPaginated(
      args.skip,
      args.take,
      user.uid
    );
  }

  @Mutation((returns) => User)
  async registerUser(
    @Arg("data", (type) => AddUserInput) data: AddUserInput,
    @Ctx() context: SocialStandardContext
  ) {
    const existentUser = await this.userRepository.getByEmail(
      context?.auth?.uid,
      data.email
    );

    let user;

    delete data.pass;

    if (existentUser) {
      user = await this.userRepository.update(existentUser.uid, data);
    } else {
      user = await this.userRepository.create(data);
    }

    if (data.messagingToken) {
      await this.messagingTokenRepository.add(user.uid, {
        app: "TAPP",
        //context.app,
        token: data.messagingToken,
      });
    }

    return user;
  }

  @Authorized()
  @Mutation((returns) => User)
  async follow(
    @Arg("userId", (type) => ID, { description: "ID del usuario a seguir" })
    userId: string,
    @Ctx() context: SocialStandardContext
  ) {
    await this.userRepository.follow(context?.auth?.uid, userId);

    return this.userRepository.get(context?.auth?.uid, userId);
  }

  @Authorized()
  @Mutation((returns) => User)
  async unfollow(
    @Arg("userId", (type) => ID, {
      description: "ID del usuario a quitar el seguir",
    })
    userId: string,
    @Ctx() context: SocialStandardContext
  ) {
    await this.userRepository.unfollow(context?.auth?.uid, userId);

    return this.userRepository.get(context?.auth?.uid, userId);
  }

  @Authorized()
  @Mutation((returns) => User)
  async removeFollower(
    @Arg("userId", (type) => ID, {
      description: "ID del usuario a quitar el seguir",
    })
    userId: string,
    @Ctx() context: SocialStandardContext
  ) {
    await this.userRepository.unfollow(userId, context?.auth?.uid);

    return this.userRepository.getWithoutValidation(context?.auth?.uid);
  }

  @Authorized()
  @Mutation((returns) => User)
  async deleteUser(@Ctx() context: SocialStandardContext) {
    return this.userRepository.delete(context?.auth?.uid);
  }

  @Authorized()
  @Mutation((returns) => User)
  async updateUser(
    @Arg("data", (type) => UpdateUserInput) data: UpdateUserInput,
    @Ctx() context: SocialStandardContext
  ) {
    assert(
      !data.profilePictureFile || !data.profilePictureBase64,
      "No se pueden subir dos fotos a la vez."
    );

    const user = await this.userRepository.getWithoutValidation(
      context.auth.uid
    );

    if (data.profilePictureFile) {
      const file = await saveFile(
        data.profilePictureFile,
        `users/${context.auth.uid}`
      );

      await this.fileRepository.attachProfilePicture(context.auth.uid, file);

      delete data.profilePictureFile;
    }

    if (data.profilePictureBase64) {
      const file = await saveBase64File(
        data.profilePictureBase64,
        `users/${context.auth.uid}`
      );

      console.log({ file });

      await this.fileRepository.attachProfilePicture(context.auth.uid, file);

      delete data.profilePictureBase64;
    }

    if (data.username && data.username !== user.username) {
      assert(
        !(await this.userRepository.usernameExists(data.username)),
        "Ya existe un usuario con ese username"
      );
    }

    if (data.messagingToken) {
      await this.messagingTokenRepository.add(context.auth.uid, {
        token: data.messagingToken,
        app: context.app,
      });

      delete data.messagingToken;
    }

    return await this.userRepository.update(context.auth.uid, data);
  }

  @Authorized(AuthRole.ADMIN)
  @Mutation((returns) => User)
  async setUserRole(
    @Arg("userId", (type) => ID) userId: string,
    @Arg("role", (type) => AuthRole) role: AuthRole
  ) {
    return this.userRepository.update(userId, {
      role: role,
    });
  }

  @Authorized()
  @Mutation((returns) => User)
  async blockUser(
    @Arg("data", (type) => NewBlockedUserInput)
    { blockedUserId }: NewBlockedUserInput,
    @Ctx() context: SocialStandardContext
  ) {
    return this.userRepository.block(context.auth.uid, blockedUserId);
  }

  @Authorized()
  @Mutation((returns) => Boolean)
  async addUserToTrustList(
    @Arg("data", (type) => UserTrustListInput)
    { username, email }: UserTrustListInput,
    @Ctx() context: SocialStandardContext
  ) {
    assert(
      username || email,
      "Se necesita el username o el email para agregar a la lista de confianza"
    );

    await this.userRepository.addToTrustList(
      context.auth.uid,
      username ?? email
    );

    return true;
  }

  @Authorized()
  @Mutation((returns) => User)
  async removeUserFromTrustList(
    @Arg("removeUserId", (type) => ID) removeUserId: string,
    @Ctx() context: SocialStandardContext
  ) {
    return this.userRepository.removeFromTrustList(
      context.auth.uid,
      removeUserId
    );
  }

  @Authorized()
  @Mutation((returns) => Review)
  async sendReview(
    @Arg("data", (type) => UserReviewInput)
    { userId, ...data }: UserReviewInput,
    @Ctx() context: SocialStandardContext
  ) {
    return this.reviewRepository.add(userId, {
      ...data,
      createdBy: context.auth.uid,
    });
  }

  @FieldResolver((returns) => Int)
  async reportCount(@Root() user: User): Promise<number> {
    return this.reportRepository.count({
      belongsToId: user.uid,
    });
  }

  @BelongsTo("uid")
  @FieldResolver((returns) => [User])
  async following(
    @Root() user: User,
    @Ctx() context: SocialStandardContext
  ): Promise<User[]> {
    return this.userRepository.getAllIn(context.auth.uid, user.followingIds);
  }

  @BelongsToOrNull("uid")
  @FieldResolver((returns) => String, { nullable: true })
  async messagingToken(
    @Root() user: User,
    @Ctx() context: SocialStandardContext
  ): Promise<String> {
    console.log(user.uid, context.app);

    return (await this.messagingTokenRepository.get(user.uid, context.app))
      ?.token;
  }

  @BelongsTo("uid")
  @FieldResolver((returns) => [User])
  async followers(@Root() user: User, @Ctx() context: SocialStandardContext) {
    return this.userRepository.followers(context.auth.uid, user.uid);
  }

  @FieldResolver((returns) => FileData, { nullable: true })
  async profilePicture(@Root() user: User): Promise<FileData> {
    if (!user.profilePictureId) return null;
    return this.fileRepository.get(user.profilePictureId);
  }

  @FieldResolver((returns) => Int)
  followerCount(@Root() user: User): Promise<number> {
    return this.userRepository.followerCount(user.uid);
  }

  @FieldResolver((returns) => Int)
  followingCount(@Root() user: User): number {
    return user.followingIds.length;
  }
}
