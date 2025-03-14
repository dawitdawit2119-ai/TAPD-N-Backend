import { ResolverService } from "@tsed/typegraphql";
import admin from "firebase-admin";
import { delegateToSchema } from "@graphql-tools/delegate";
import assert from "assert";
import faker from "faker";
import { GraphQLResolveInfo } from "graphql";
import request from "graphql-request";
import { Arg, Authorized, Ctx, Info, Mutation } from "type-graphql";
import { PORT, SYSTEM_ACCESS_HEADERS } from "../../constants";
import { TappContext } from "../../data/models/tapp_context";
import {
  AddUserInput,
  AppNames,
  AuthRole,
  RegisterFakeUsers,
  RegisterFakeUsersMutation,
  UpdateUserInput,
  User,
} from "../../generated/graphql";
import { generateRandomPhoneNumber } from "../../utils";
import { UserRepository } from "./data/repositories/user.repository";
import { AddFieldToDelegatedRequest } from "../../lib/transforms/add_field_to_delegated_request";

@ResolverService(User)
export class UserResolver {
  constructor(private userRepository: UserRepository) {}

  @Mutation((returns) => User)
  async registerUser(
    @Arg("data", (type) => AddUserInput) data: AddUserInput,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    data.feedChannel = 0;

    const existingUser = await admin
      .auth()
      .getUserByEmail(data.email)
      .catch<undefined>((res) => undefined);

    assert(!existingUser, "User already registered.");

    const response: User = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "registerUser",
      args: data,
      info,
      context,
      transforms: [
        {
          transformRequest: AddFieldToDelegatedRequest(
            context.centralSchema,
            "User",
            "uid"
          ),
        },
        {
          transformRequest: AddFieldToDelegatedRequest(
            context.centralSchema,
            "User",
            "profilePicture"
          ),
        },
        {
          transformRequest: AddFieldToDelegatedRequest(
            context.centralSchema,
            "FileData",
            "url"
          ),
        },
      ],
    });

    await admin.auth().createUser({
      email: data.email,
      displayName: data.username,
      emailVerified: false,
      password: data.pass,
      phoneNumber: data.phone,
      photoURL: response?.profilePicture?.url,
      uid: response.uid,
    });

    this.userRepository.update(response.uid, {
      id: response.uid,
    });

    return response;
  }

  @Authorized(AuthRole.Admin)
  @Mutation((returns) => [String])
  async generateFakeUsers(
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    faker.setLocale("es_MX");

    const names: [string, string, string][] = [
      ["Lucía", "Rodriguez", "Luci_Rod"],
      ["Martina", "Pereyra", "MarPere3"],
      ["Daniela", "Duarte", "DanielaD11"],
      ["Juana", "Martinez", "Juana_Mart"],
      ["Rodriga", "Gonzales", "RodriG"],
    ];

    const now = Date.now();

    const res = [];

    for (let i = 0; i < names.length; i++) {
      const user = names[i];
      const args = {
        data: {
          email: `${user[2].toLowerCase()}@tapp.com`,
          app: AppNames.Tapp,
          description: "",
          birthday: faker.date.past().getTime(),
          feedChannel: 1,
          isProfilePictureEnabled: true,
          language: "es_MX",
          lastName: user[1],
          name: user[0],
          occupation: "",
          pass: "TappPass2022",
          phone: `+52${generateRandomPhoneNumber()}`,
          uid: `FAKE_USER_${i + now}`,
          username: user[2],
        },
      };

      res.push(
        (
          (await request(
            `http://localhost:${PORT}/graphql`,
            RegisterFakeUsers,
            args,
            SYSTEM_ACCESS_HEADERS
          )) as RegisterFakeUsersMutation
        )?.registerUser?.email ?? "null"
      );
    }

    return res;
  }

  @Authorized()
  @Mutation((returns) => User)
  async updateUser(
    @Arg("data", (type) => UpdateUserInput) data: User,
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const result: User = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "updateUser",
      args: { data },
      info,
      context,
    });

    if (result.profilePicture) {
      await admin.auth().updateUser(context.auth.uid, {
        photoURL: result.profilePicture.url,
      });
    }

    if (data.email) {
      await admin.auth().updateUser(context.auth.uid, {
        email: data.email,
      });
    }

    if (data.name) {
      await admin.auth().updateUser(context.auth.uid, {
        displayName: data.name + " " + data.lastName,
      });
    }

    if (data.phone) {
      await admin.auth().updateUser(context.auth.uid, {
        phoneNumber: data.phone,
      });
    }

    return result;
  }

  @Authorized()
  @Mutation((returns) => User)
  async deleteUser(
    @Ctx() context: TappContext,
    @Info() info: GraphQLResolveInfo
  ) {
    const result: User = await delegateToSchema({
      schema: context.centralSchema,
      operation: "mutation",
      fieldName: "deleteUser",
      info,
      context,
    });

    this.userRepository.delete(context.auth.uid);

    try {
      await admin.auth().deleteUser(context.auth.uid);
    } catch (e) {
      console.log(e);
    }

    return result;
  }
}
