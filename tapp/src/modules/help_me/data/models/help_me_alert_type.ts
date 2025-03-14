import { registerEnumType } from "type-graphql";

export enum HelpMeAlertType{
  NORMAL = "NORMAL",
  DOMESTIC = "DOMESTIC",
  GUN_RISK = "GUN_RISK"
}

registerEnumType(HelpMeAlertType, {
  name: "HelpMeAlertType",
  description: "Los tipos de alerta en HelpMe"
});