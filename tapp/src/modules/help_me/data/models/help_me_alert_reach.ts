import { registerEnumType } from "type-graphql";

export enum HelpMeAlertReach{
  ALL = "ALL",
  NEARBY_USERS = "NEARBY_USERS",
  AUTHORITIES = "AUTHORITIES",
  TRUST_LIST = "TRUST_LIST"
}

registerEnumType(HelpMeAlertReach, {
  name: "HelpMeAlertReach",
  description: "El alcance de la alerta"
});