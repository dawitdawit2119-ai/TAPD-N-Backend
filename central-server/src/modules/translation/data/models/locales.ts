import { registerEnumType } from "type-graphql";

export enum Locales {
  es = "es",
  en = "en",
  de = "de",
  fr = "fr",
  hi = "hi",
  pt = "pt"
}

registerEnumType(Locales, {
  name: "Locales",
  description: "Codigo de idioma disponible en el sistema"
});