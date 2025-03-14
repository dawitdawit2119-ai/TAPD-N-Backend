import { Field, ObjectType } from "type-graphql";
import { FileData as FileDataClass } from "@prisma/client";

@ObjectType({ description: "Modelo de un archivo" })
export class FileData implements FileDataClass {
  id: string;

  @Field((type) => String)
  url: string;

  @Field((type) => String)
  contentType: string;
}
