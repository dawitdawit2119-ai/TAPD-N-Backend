import * as TypeGraphQL from "type-graphql";
export { TypeGraphQL };
import { FileUpload, GraphQLUpload } from "graphql-upload";
import { GraphQLJSONObject } from "graphql-type-json";
import { GraphQLDateTime } from "../utils";
import gql from "graphql-tag";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type FixDecorator<T> = T;
export type GetChatUserIdsQueryVariables = Exact<{
  chatId: Scalars["ID"];
}>;

export type GetChatUserIdsQuery = {
  __typename?: "Query";
  chat: { __typename?: "Chat"; userIds: Array<string> };
};

export type GetMessagingTokensQueryVariables = Exact<{
  userIds?: InputMaybe<Array<Scalars["ID"]> | Scalars["ID"]>;
}>;

export type GetMessagingTokensQuery = {
  __typename?: "Query";
  users: Array<{ __typename?: "User"; messagingToken?: string | null }>;
};

export type GetNearbyUsersSuperAttrsQueryVariables = Exact<{
  userIds: Array<Scalars["ID"]> | Scalars["ID"];
}>;

export type GetNearbyUsersSuperAttrsQuery = {
  __typename?: "Query";
  users: Array<{
    __typename?: "User";
    uid: string;
    isDirector: boolean;
    isOfficer: boolean;
  }>;
};

export type GetNotificationTranslationQueryVariables = Exact<{
  locale: Locales;
  title: Scalars["ID"];
  desc: Scalars["ID"];
}>;

export type GetNotificationTranslationQuery = {
  __typename?: "Query";
  title: { __typename?: "Translation"; translation: string };
  body: { __typename?: "Translation"; translation: string };
};

export type GetPostUserQueryVariables = Exact<{
  postId: Scalars["ID"];
}>;

export type GetPostUserQuery = {
  __typename?: "Query";
  post: { __typename?: "Post"; userId: string };
};

export type GetUniversalUsersQueryVariables = Exact<{ [key: string]: never }>;

export type GetUniversalUsersQuery = {
  __typename?: "Query";
  universalUsers: Array<{ __typename?: "User"; uid: string }>;
};

export type GetUserQueryVariables = Exact<{
  id: Scalars["ID"];
}>;

export type GetUserQuery = {
  __typename?: "Query";
  user: { __typename?: "User"; username?: string | null };
};

export type GetUserFollowingQueryVariables = Exact<{ [key: string]: never }>;

export type GetUserFollowingQuery = {
  __typename?: "Query";
  currentUser: {
    __typename?: "User";
    followers: Array<{ __typename?: "User"; uid: string }>;
  };
};

export type GetUserNotificationInfoQueryVariables = Exact<{
  userId: Scalars["ID"];
}>;

export type GetUserNotificationInfoQuery = {
  __typename?: "Query";
  user: {
    __typename?: "User";
    name?: string | null;
    language?: string | null;
    phone?: string | null;
    trustList?: Array<string> | null;
  };
};

export type GetVerifiedUsersQueryVariables = Exact<{ [key: string]: never }>;

export type GetVerifiedUsersQuery = {
  __typename?: "Query";
  verifiedUsers: Array<{ __typename?: "User"; uid: string }>;
};

export type RegisterFakeUsersMutationVariables = Exact<{
  data: AddUserInput;
}>;

export type RegisterFakeUsersMutation = {
  __typename?: "Mutation";
  registerUser: { __typename?: "User"; email: string };
};

export type SaveNotificationMutationVariables = Exact<{
  data: NewNotificationInput;
}>;

export type SaveNotificationMutation = {
  __typename?: "Mutation";
  saveNotification: { __typename?: "Notification"; id: string };
};

export const GetChatUserIds = gql`
  query GetChatUserIds($chatId: ID!) {
    chat(chatId: $chatId) {
      userIds
    }
  }
`;
export const GetMessagingTokens = gql`
  query GetMessagingTokens($userIds: [ID!]) {
    users(only: $userIds) {
      messagingToken
    }
  }
`;
export const GetNearbyUsersSuperAttrs = gql`
  query GetNearbyUsersSuperAttrs($userIds: [ID!]!) {
    users(only: $userIds) {
      uid
      isDirector
      isOfficer
    }
  }
`;
export const GetNotificationTranslation = gql`
  query GetNotificationTranslation($locale: Locales!, $title: ID!, $desc: ID!) {
    title: translation(id: $title, locale: $locale) {
      translation
    }
    body: translation(id: $desc, locale: $locale) {
      translation
    }
  }
`;
export const GetPostUser = gql`
  query GetPostUser($postId: ID!) {
    post(postId: $postId) {
      userId
    }
  }
`;
export const GetUniversalUsers = gql`
  query GetUniversalUsers {
    universalUsers {
      uid
    }
  }
`;
export const GetUser = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      username
    }
  }
`;
export const GetUserFollowing = gql`
  query GetUserFollowing {
    currentUser {
      followers {
        uid
      }
    }
  }
`;
export const GetUserNotificationInfo = gql`
  query GetUserNotificationInfo($userId: ID!) {
    user(id: $userId) {
      name
      language
      phone
      trustList
    }
  }
`;
export const GetVerifiedUsers = gql`
  query GetVerifiedUsers {
    verifiedUsers {
      uid
    }
  }
`;
export const RegisterFakeUsers = gql`
  mutation RegisterFakeUsers($data: AddUserInput!) {
    registerUser(data: $data) {
      email
    }
  }
`;
export const SaveNotification = gql`
  mutation SaveNotification($data: NewNotificationInput!) {
    saveNotification(data: $data) {
      id
    }
  }
`;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  DateTime: Date;
  JSONObject: any;
  Upload: FileUpload;
};

@TypeGraphQL.InputType({ description: "Nuevo usuario" })
export class AddUserInput {
  @TypeGraphQL.Field((type) => AppNames, { nullable: true })
  app?: Maybe<AppNames>;

  @TypeGraphQL.Field((type) => GraphQLDateTime, { nullable: true })
  birthday?: Maybe<Scalars["DateTime"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  description?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  email!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  feedChannel?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  gender?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  hobby?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Boolean, { nullable: true })
  isProfilePictureEnabled?: Maybe<Scalars["Boolean"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  language?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  lastName?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  maritalStatus?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  messagingToken?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  name?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  occupation?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  pass?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  phone?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  sexualPreference?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  uid?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  username?: Maybe<Scalars["String"]>;
}

export enum AppNames {
  Antivid = "ANTIVID",
  Fusha = "FUSHA",
  Petmatch = "PETMATCH",
  Tapp = "TAPP",
  TappMarket = "TAPP_MARKET",
}
TypeGraphQL.registerEnumType(AppNames, { name: "AppNames" });

export enum AuthRole {
  Admin = "ADMIN",
  Customer = "CUSTOMER",
}
TypeGraphQL.registerEnumType(AuthRole, { name: "AuthRole" });

@TypeGraphQL.InputType()
export class Base64Content {
  @TypeGraphQL.Field((type) => String)
  base64Data!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  contentType!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  extention!: Scalars["String"];
}

@TypeGraphQL.InputType()
export class BasicPaginationInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  skip!: Scalars["Int"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  take!: Scalars["Int"];
}

@TypeGraphQL.ObjectType()
export class BugReport {
  __typename?: "BugReport";

  @TypeGraphQL.Field((type) => AppNames)
  app!: FixDecorator<AppNames>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  createdAt!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => String)
  description!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];

  @TypeGraphQL.Field((type) => [FileData])
  pictures!: Array<FileData>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  updatedAt!: Scalars["DateTime"];
}

@TypeGraphQL.InputType()
export class BugReportInput {
  @TypeGraphQL.Field((type) => String)
  description!: Scalars["String"];

  @TypeGraphQL.Field((type) => [Base64Content])
  picturesBase64!: Array<Base64Content>;
}

@TypeGraphQL.ObjectType()
export class Chat {
  __typename?: "Chat";

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => ChatMessage, { nullable: true })
  lastMessage?: Maybe<ChatMessage>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  lastMessageDate!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => User)
  me!: FixDecorator<User>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  messageCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [ChatMessage])
  messages!: Array<ChatMessage>;

  @TypeGraphQL.Field((type) => [User])
  receivers!: Array<User>;

  @TypeGraphQL.Field((type) => [String])
  userIds!: Array<Scalars["String"]>;
}

@TypeGraphQL.ArgsType()
export class ChatMessagesArgs {
  @TypeGraphQL.Field((type) => BasicPaginationInput)
  paginate!: FixDecorator<BasicPaginationInput>;
}

@TypeGraphQL.ObjectType()
export class ChatMessage {
  __typename?: "ChatMessage";

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => [FileData])
  content!: Array<FileData>;

  @TypeGraphQL.Field((type) => FileData, { nullable: true })
  contentFirst?: Maybe<FileData>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  date!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  messageId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class ChatMessageInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => [GraphQLUpload], { nullable: true })
  content?: Maybe<Array<Scalars["Upload"]>>;

  @TypeGraphQL.Field((type) => [Base64Content], { nullable: true })
  contentBase64?: Maybe<Array<Base64Content>>;

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];
}

@TypeGraphQL.ObjectType({
  description: "Modelo de las publicaciones de los usuarios",
})
export class Comment {
  __typename?: "Comment";

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  commentId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  date!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => [String])
  dislikes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => [String])
  likes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  reportCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [Report])
  reports!: Array<Report>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  username!: Scalars["String"];
}

/** Modelo de las publicaciones de los usuarios */
@TypeGraphQL.ArgsType()
export class CommentReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.InputType()
export class CreateChatInput {
  @TypeGraphQL.Field((type) => [TypeGraphQL.ID])
  to!: Array<Scalars["ID"]>;
}

@TypeGraphQL.ObjectType({ description: "Modelo de un archivo" })
export class FileData {
  __typename?: "FileData";

  @TypeGraphQL.Field((type) => String)
  contentType!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  url!: Scalars["String"];
}

@TypeGraphQL.ObjectType({
  description: "Modelo de las publicaciones de los usuarios con distancia",
})
export class GeolocatedPost {
  __typename?: "GeolocatedPost";

  @TypeGraphQL.Field((type) => [Comment])
  comments!: Array<Comment>;

  @TypeGraphQL.Field((type) => [FileData], { nullable: true })
  content?: Maybe<Array<FileData>>;

  @TypeGraphQL.Field((type) => FileData, { nullable: true })
  contentFirst?: Maybe<FileData>;

  @TypeGraphQL.Field((type) => GeoPoint, { nullable: true })
  coordinates?: Maybe<GeoPoint>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  date!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => [String])
  dislikes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  distance!: Scalars["Float"];

  @TypeGraphQL.Field((type) => Boolean)
  isStream!: Scalars["Boolean"];

  @TypeGraphQL.Field((type) => [String])
  likes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  reportCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [Report])
  reports!: Array<Report>;

  @TypeGraphQL.Field((type) => User)
  userData!: FixDecorator<User>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

/** Modelo de las publicaciones de los usuarios con distancia */
@TypeGraphQL.ArgsType()
export class GeolocatedPostCommentsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  postId?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  userId?: Maybe<Scalars["ID"]>;
}

/** Modelo de las publicaciones de los usuarios con distancia */
@TypeGraphQL.ArgsType()
export class GeolocatedPostReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.ObjectType()
export class GeoPoint {
  __typename?: "GeoPoint";

  @TypeGraphQL.Field((type) => [TypeGraphQL.Float])
  coordinates!: Array<Scalars["Float"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  latitude!: Scalars["Float"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  longitude!: Scalars["Float"];

  @TypeGraphQL.Field((type) => String)
  type!: Scalars["String"];
}

@TypeGraphQL.InputType()
export class GeoPointInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  latitude!: Scalars["Float"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  longitude!: Scalars["Float"];
}

/** Codigo de idioma disponible en el sistema */
export enum Locales {
  De = "de",
  En = "en",
  Es = "es",
  Fr = "fr",
  Hi = "hi",
  Pt = "pt",
}
TypeGraphQL.registerEnumType(Locales, { name: "Locales" });

export type Mutation = {
  __typename?: "Mutation";
  addUserToTrustList: Scalars["Boolean"];
  blockUser: User;
  commentPost: Comment;
  createChat: Chat;
  deleteUser: User;
  follow: User;
  registerUser: User;
  removeFollower: User;
  removePost: Post;
  removeUserFromTrustList: User;
  reportComment: Report;
  reportPost: Report;
  reportUser: Report;
  saveNotification: Notification;
  sendBugReport: BugReport;
  sendChatMessage: ChatMessage;
  sendPost: Post;
  sendReview: Review;
  setUserRole: User;
  toggleDislikeComment: Comment;
  toggleDislikePost: Scalars["Boolean"];
  toggleLikeComment: Comment;
  toggleLikePost: Scalars["Boolean"];
  unfollow: User;
  updateUser: User;
};

@TypeGraphQL.ArgsType()
export class MutationAddUserToTrustListArgs {
  @TypeGraphQL.Field((type) => UserTrustListInput)
  data!: FixDecorator<UserTrustListInput>;
}

@TypeGraphQL.ArgsType()
export class MutationBlockUserArgs {
  @TypeGraphQL.Field((type) => NewBlockedUserInput)
  data!: FixDecorator<NewBlockedUserInput>;
}

@TypeGraphQL.ArgsType()
export class MutationCommentPostArgs {
  @TypeGraphQL.Field((type) => NewCommentInput)
  data!: FixDecorator<NewCommentInput>;
}

@TypeGraphQL.ArgsType()
export class MutationCreateChatArgs {
  @TypeGraphQL.Field((type) => CreateChatInput)
  data!: FixDecorator<CreateChatInput>;
}

@TypeGraphQL.ArgsType()
export class MutationFollowArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID, {
    description: "[object Object]",
  })
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class MutationRegisterUserArgs {
  @TypeGraphQL.Field((type) => AddUserInput)
  data!: FixDecorator<AddUserInput>;
}

@TypeGraphQL.ArgsType()
export class MutationRemoveFollowerArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID, {
    description: "[object Object]",
  })
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class MutationRemovePostArgs {
  @TypeGraphQL.Field((type) => RemovePostArgs)
  data!: FixDecorator<RemovePostArgs>;
}

@TypeGraphQL.ArgsType()
export class MutationRemoveUserFromTrustListArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  removeUserId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class MutationReportCommentArgs {
  @TypeGraphQL.Field((type) => NewReportInput)
  data!: FixDecorator<NewReportInput>;
}

@TypeGraphQL.ArgsType()
export class MutationReportPostArgs {
  @TypeGraphQL.Field((type) => NewReportInput)
  data!: FixDecorator<NewReportInput>;
}

@TypeGraphQL.ArgsType()
export class MutationReportUserArgs {
  @TypeGraphQL.Field((type) => NewReportInput)
  data!: FixDecorator<NewReportInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSaveNotificationArgs {
  @TypeGraphQL.Field((type) => NewNotificationInput)
  data!: FixDecorator<NewNotificationInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSendBugReportArgs {
  @TypeGraphQL.Field((type) => BugReportInput)
  data!: FixDecorator<BugReportInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSendChatMessageArgs {
  @TypeGraphQL.Field((type) => ChatMessageInput)
  data!: FixDecorator<ChatMessageInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSendPostArgs {
  @TypeGraphQL.Field((type) => NewPostInput)
  data!: FixDecorator<NewPostInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSendReviewArgs {
  @TypeGraphQL.Field((type) => UserReviewInput)
  data!: FixDecorator<UserReviewInput>;
}

@TypeGraphQL.ArgsType()
export class MutationSetUserRoleArgs {
  @TypeGraphQL.Field((type) => AuthRole)
  role!: FixDecorator<AuthRole>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class MutationToggleDislikeCommentArgs {
  @TypeGraphQL.Field((type) => ToggleCommentReactionInput)
  data!: FixDecorator<ToggleCommentReactionInput>;
}

@TypeGraphQL.ArgsType()
export class MutationToggleDislikePostArgs {
  @TypeGraphQL.Field((type) => TogglePostReactionInput)
  data!: FixDecorator<TogglePostReactionInput>;
}

@TypeGraphQL.ArgsType()
export class MutationToggleLikeCommentArgs {
  @TypeGraphQL.Field((type) => ToggleCommentReactionInput)
  data!: FixDecorator<ToggleCommentReactionInput>;
}

@TypeGraphQL.ArgsType()
export class MutationToggleLikePostArgs {
  @TypeGraphQL.Field((type) => TogglePostReactionInput)
  data!: FixDecorator<TogglePostReactionInput>;
}

@TypeGraphQL.ArgsType()
export class MutationUnfollowArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID, {
    description: "[object Object]",
  })
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class MutationUpdateUserArgs {
  @TypeGraphQL.Field((type) => UpdateUserInput)
  data!: FixDecorator<UpdateUserInput>;
}

@TypeGraphQL.InputType()
export class NewBlockedUserInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  blockedUserId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class NewCommentInput {
  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class NewNotificationInput {
  @TypeGraphQL.Field((type) => GraphQLJSONObject, { nullable: true })
  extras?: Maybe<Scalars["JSONObject"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  from?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => String)
  msg!: Scalars["String"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  notificationType?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  title!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class NewPostInput {
  @TypeGraphQL.Field((type) => [GraphQLUpload], { nullable: true })
  content?: Maybe<Array<Scalars["Upload"]>>;

  @TypeGraphQL.Field((type) => [Base64Content], { nullable: true })
  contentBase64?: Maybe<Array<Base64Content>>;

  @TypeGraphQL.Field((type) => GeoPointInput, { nullable: true })
  coordinates?: Maybe<GeoPointInput>;

  @TypeGraphQL.Field((type) => Boolean, { nullable: true })
  isStream?: Maybe<Scalars["Boolean"]>;

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];
}

@TypeGraphQL.InputType()
export class NewReportInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  docId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  reason!: Scalars["String"];
}

@TypeGraphQL.ObjectType({
  description: "Modelo de las notificaciones de los usuarios",
})
export class Notification {
  __typename?: "Notification";

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  date!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => GraphQLJSONObject, { nullable: true })
  extras?: Maybe<Scalars["JSONObject"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  from?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  msg!: Scalars["String"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  notificationType?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  title!: Scalars["String"];
}

@TypeGraphQL.ObjectType({
  description: "Modelo de las publicaciones de los usuarios",
})
export class Post {
  __typename?: "Post";

  @TypeGraphQL.Field((type) => [Comment])
  comments!: Array<Comment>;

  @TypeGraphQL.Field((type) => [FileData], { nullable: true })
  content?: Maybe<Array<FileData>>;

  @TypeGraphQL.Field((type) => FileData, { nullable: true })
  contentFirst?: Maybe<FileData>;

  @TypeGraphQL.Field((type) => GeoPoint, { nullable: true })
  coordinates?: Maybe<GeoPoint>;

  @TypeGraphQL.Field((type) => GraphQLDateTime)
  date!: Scalars["DateTime"];

  @TypeGraphQL.Field((type) => [String])
  dislikes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Boolean)
  isStream!: Scalars["Boolean"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  recordingUrl?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => [String])
  likes!: Array<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  reportCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [Report])
  reports!: Array<Report>;

  @TypeGraphQL.Field((type) => User)
  userData!: FixDecorator<User>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

/** Modelo de las publicaciones de los usuarios */
@TypeGraphQL.ArgsType()
export class PostCommentsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  postId?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  userId?: Maybe<Scalars["ID"]>;
}

/** Modelo de las publicaciones de los usuarios */
@TypeGraphQL.ArgsType()
export class PostReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

export type Query = {
  __typename?: "Query";
  bugReports: Array<BugReport>;
  chat: Chat;
  chatMessages: Array<ChatMessage>;
  chats: Array<Chat>;
  comment: Comment;
  commentReports: Array<Report>;
  comments: Array<Comment>;
  currentUser: User;
  nearbyPosts: Array<GeolocatedPost>;
  notifications: Array<Notification>;
  post: Post;
  postReports: Array<Report>;
  posts: Array<Post>;
  reports: Array<Report>;
  translation: Translation;
  universalUsers: Array<User>;
  user: User;
  userReports: Array<Report>;
  users: Array<User>;
  verifiedUsers: Array<User>;
};

@TypeGraphQL.ArgsType()
export class QueryBugReportsArgs {
  @TypeGraphQL.Field((type) => BasicPaginationInput)
  pagination!: FixDecorator<BasicPaginationInput>;
}

@TypeGraphQL.ArgsType()
export class QueryChatArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryChatMessagesArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => BasicPaginationInput, { nullable: true })
  paginate?: Maybe<BasicPaginationInput>;
}

@TypeGraphQL.ArgsType()
export class QueryChatsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryCommentArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  commentId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryCommentReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  commentId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.ArgsType()
export class QueryCommentsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryNearbyPostsArgs {
  @TypeGraphQL.Field((type) => GeoPointInput)
  coordinates!: FixDecorator<GeoPointInput>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  limit?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Float)
  radius!: Scalars["Float"];
}

@TypeGraphQL.ArgsType()
export class QueryNotificationsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryPostArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryPostReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.ArgsType()
export class QueryPostsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.ArgsType()
export class QueryTranslationArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];

  @TypeGraphQL.Field((type) => Locales)
  locale!: FixDecorator<Locales>;
}

@TypeGraphQL.ArgsType()
export class QueryUserArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryUserReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.ArgsType()
export class QueryUsersArgs {
  @TypeGraphQL.Field((type) => [TypeGraphQL.ID], { nullable: true })
  only?: Maybe<Array<Scalars["ID"]>>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.InputType()
export class RemovePostArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];
}

@TypeGraphQL.ObjectType({ description: "Modelo de las traducciones" })
export class Report {
  __typename?: "Report";

  @TypeGraphQL.Field((type) => String)
  reason!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  refId?: Maybe<Scalars["ID"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  reportId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  type!: Scalars["String"];
}

@TypeGraphQL.ObjectType()
export class Review {
  __typename?: "Review";

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  subject!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

export type Subscription = {
  __typename?: "Subscription";
  onNewChatMessage: ChatMessage;
};

@TypeGraphQL.ArgsType()
export class SubscriptionOnNewChatMessageArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  chatId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class ToggleCommentReactionInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  commentId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class TogglePostReactionInput {
  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  postId!: Scalars["ID"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID, { nullable: true })
  userId?: Maybe<Scalars["ID"]>;
}

@TypeGraphQL.ObjectType({ description: "Modelo de las traducciones" })
export class Translation {
  __typename?: "Translation";

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  id!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String)
  original!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  translation!: Scalars["String"];
}

@TypeGraphQL.InputType({ description: "Editar usuario" })
export class UpdateUserInput {
  @TypeGraphQL.Field((type) => GraphQLDateTime, { nullable: true })
  birthday?: Maybe<Scalars["DateTime"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  description?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  email?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  feedChannel?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  gender?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  hobby?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Boolean, { nullable: true })
  isProfilePictureEnabled?: Maybe<Scalars["Boolean"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  language?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  lastName?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  maritalStatus?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  messagingToken?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  name?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  occupation?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  phone?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Base64Content, { nullable: true })
  profilePictureBase64?: Maybe<Base64Content>;

  @TypeGraphQL.Field((type) => GraphQLUpload, { nullable: true })
  profilePictureFile?: Maybe<Scalars["Upload"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  sexualPreference?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  username?: Maybe<Scalars["String"]>;
}

@TypeGraphQL.ObjectType({ description: "Modelo de los usuarios" })
export class User {
  __typename?: "User";

  @TypeGraphQL.Field((type) => GraphQLDateTime, { nullable: true })
  birthday?: Maybe<Scalars["DateTime"]>;

  @TypeGraphQL.Field((type) => [Chat])
  chats!: Array<Chat>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  description?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String)
  email!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  feedChannel!: Scalars["Int"];

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  followerCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [User])
  followers!: Array<User>;

  @TypeGraphQL.Field((type) => [User])
  following!: Array<User>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  followingCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  gender?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  hobby?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Boolean)
  isDirector!: Scalars["Boolean"];

  @TypeGraphQL.Field((type) => Boolean)
  isOfficer!: Scalars["Boolean"];

  @TypeGraphQL.Field((type) => Boolean)
  isProfilePictureEnabled!: Scalars["Boolean"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  language?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  lastName?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  maritalStatus?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  messagingToken?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  name?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => [Notification])
  notifications!: Array<Notification>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  occupation?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  phone?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => [Post])
  posts!: Array<Post>;

  @TypeGraphQL.Field((type) => FileData, { nullable: true })
  profilePicture?: Maybe<FileData>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int)
  reportCount!: Scalars["Int"];

  @TypeGraphQL.Field((type) => [Report])
  reports!: Array<Report>;

  @TypeGraphQL.Field((type) => AuthRole)
  role!: FixDecorator<AuthRole>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  sexualPreference?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => [String], { nullable: true })
  trustList?: Maybe<Array<Scalars["String"]>>;

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  uid!: Scalars["ID"];

  @TypeGraphQL.Field((type) => String, { nullable: true })
  username?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => Boolean)
  verified!: Scalars["Boolean"];
}

/** Modelo de los usuarios */
@TypeGraphQL.ArgsType()
export class UserNotificationsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

/** Modelo de los usuarios */
@TypeGraphQL.ArgsType()
export class UserPostsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

/** Modelo de los usuarios */
@TypeGraphQL.ArgsType()
export class UserReportsArgs {
  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  first?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  last?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  skip?: Maybe<Scalars["Int"]>;

  @TypeGraphQL.Field((type) => TypeGraphQL.Int, { nullable: true })
  take?: Maybe<Scalars["Int"]>;
}

@TypeGraphQL.InputType()
export class UserReviewInput {
  @TypeGraphQL.Field((type) => String)
  message!: Scalars["String"];

  @TypeGraphQL.Field((type) => String)
  subject!: Scalars["String"];

  @TypeGraphQL.Field((type) => TypeGraphQL.ID)
  userId!: Scalars["ID"];
}

@TypeGraphQL.InputType()
export class UserTrustListInput {
  @TypeGraphQL.Field((type) => String, { nullable: true })
  email?: Maybe<Scalars["String"]>;

  @TypeGraphQL.Field((type) => String, { nullable: true })
  username?: Maybe<Scalars["String"]>;
}
