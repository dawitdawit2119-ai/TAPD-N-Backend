import { FileUpload, GraphQLUpload } from 'graphql-upload';
import { Field, ID, InputType } from 'type-graphql';
import { Base64Content } from '../../../../data/models/base64_content';

@InputType()
export class ChatMessageInput{
    @Field(type => ID)
    chatId: string;

    @Field(type => String)
    message: string;

    @Field(type => [GraphQLUpload], {nullable: true})
    content?: Promise<FileUpload>[];

    @Field(type => [Base64Content], {nullable: true})
    contentBase64?: Base64Content[];
}