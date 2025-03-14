import { Field, Float, ID, InputType } from "type-graphql";
import { HelpMeAlertReach } from "../models/help_me_alert_reach";
import { HelpMeAlertType } from "../models/help_me_alert_type";

@InputType()
export class HelpMeAlertInput{
    @Field(type => Float)
    latitude: number;

    @Field(type => Float)
    longitude: number;

    @Field(type => HelpMeAlertType, {nullable: true})
    alertType: HelpMeAlertType = HelpMeAlertType.NORMAL;

    @Field(type => HelpMeAlertReach, {nullable: true})
    alertReach: HelpMeAlertReach = HelpMeAlertReach.ALL;
}