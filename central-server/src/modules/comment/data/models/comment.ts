import { GraphQLDateTime } from "../../../../utils";
import { ObjectType, Field, ID } from "type-graphql";
import { Comment as CommentClass } from "@prisma/client";

@ObjectType({ description: "Modelo de las publicaciones de los usuarios" })
export class Comment implements CommentClass {
  @Field((type) => ID)
  commentId: string;

  @Field((type) => GraphQLDateTime)
  date: Date;

  @Field((type) => [String])
  dislikes: string[];

  @Field((type) => [String])
  likes: string[];

  @Field((type) => String)
  message: string;

  @Field((type) => ID)
  userId: string;

  @Field((type) => ID)
  postId: string;

  @Field((type) => String)
  username: string;
}
