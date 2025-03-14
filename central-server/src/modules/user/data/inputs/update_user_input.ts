import { GraphQLDateTime } from '../../../../utils';
import { FileUpload, GraphQLUpload } from "graphql-upload";
import { Field, InputType, Int } from "type-graphql";
import { Base64Content } from "../../../../data/models/base64_content";
import { User } from "../models/user";
import { GeoPoint } from '../../../post/data/models/geo_point';

@InputType({ description: "Editar usuario" })
export class UpdateUserInput implements Partial<User> {
    @Field(type => String, { nullable: true })
    email?: string;

    @Field(type => String, { nullable: true })
    username?: string;

    @Field(type => String, { nullable: true })
    name?: string;

    @Field(type => String, { nullable: true })
    lastName?: string;

    @Field(type => String, { nullable: true })
    language?: string;

    @Field(type => String, { nullable: true })
    maritalStatus?: string;

    @Field(type => GraphQLUpload, { nullable: true })
    profilePictureFile: Promise<FileUpload>;

    @Field(type => Base64Content, { nullable: true })
    profilePictureBase64: Base64Content;

    @Field(type => String, { nullable: true })
    messagingToken?: string;

    @Field(type => String, { nullable: true })
    sexualPreference?: string;

    @Field(type => String, { nullable: true })
    hobby?: string;

    @Field(type => GraphQLDateTime, { nullable: true })
    birthday?: Date;

    @Field(type => String, { nullable: true })
    description?: string;

    @Field(type => String, { nullable: true })
    occupation?: string;

    @Field(type => String, { nullable: true })
    gender?: string;

    @Field(type => String, { nullable: true })
    phone?: string;

    @Field(type => Boolean, { nullable: true })
    isProfilePictureEnabled?: boolean;

    @Field(type => Int, { nullable: true })
    feedChannel?: number;

    // @Field((type) => GeoPoint, { nullable: true })
    // coordinates: GeoPoint | null;
}