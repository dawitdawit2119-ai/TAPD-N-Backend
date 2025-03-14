import { FileRepository } from "./../files/data/repositories/file.repository";
import { ResolverService } from "@tsed/typegraphql";
import { FieldResolver, Root } from "type-graphql";
import { ChatMessage } from "./data/models/chat_message";
import { FileData } from "../../data/models/file_data";

@ResolverService(ChatMessage)
export class ChatMessageResolver {
  constructor(private fileRepository: FileRepository) {}

  @FieldResolver((type) => [FileData])
  content(@Root() message: ChatMessage) {
    return this.fileRepository.getAllIn(message.contentIds);
  }

  @FieldResolver((type) => FileData, { nullable: true })
  async contentFirst(@Root() message: ChatMessage) {
    return (await this.fileRepository.getAllIn(message.contentIds))[0];
  }
}
