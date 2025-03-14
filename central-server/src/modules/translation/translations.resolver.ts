import { Resolver, Query, Arg, registerEnumType, ID } from "type-graphql";
//import admin = require("firebase-admin"); -- comment by dev/d01
import admin from 'firebase-admin';
import { Translation } from "./data/models/translation";
import { Locales } from "./data/models/locales";
import { ResolverService } from "@tsed/typegraphql";

@ResolverService(Translation)
export class TranslationResolver {
  @Query((returns) => Translation, { nullable: false })
  async translation(
    @Arg("id", (type) => ID) id: string,
    @Arg("locale", (type) => Locales) locale: Locales
  ) {
    const data = await admin
      .firestore()
      .collection("translations")
      .doc(id)
      .get();
    return <Translation>{
      id: id,
      original: data.get("messageBody"),
      translation: data.get("messageTranslations")[locale],
    };
  }
}
