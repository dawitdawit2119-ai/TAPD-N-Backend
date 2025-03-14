import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class CommentRepository {
  constructor(private prisma: PrismaClient) {}

  get(id: string) {
    return this.prisma.comment.findUnique({
      where: {
        commentId: id,
      },
    });
  }

  create(postId: string, data: Prisma.CommentCreateWithoutPostInput) {
    return this.prisma.comment.create({
      data: {
        ...data,
        Post: {
          connect: {
            postId,
          },
        },
      },
    });
  }

  update(commentId: string, data: Prisma.CommentUpdateInput) {
    return this.prisma.comment.update({
      where: {
        commentId,
      },
      data,
    });
  }

  async toggleLike(userId: string, commentId: string) {
    const comment = await this.get(commentId);

    if (comment.likes.includes(userId)) {
      return this.update(commentId, {
        likes: {
          set: comment.likes.filter((it) => it !== userId),
        },
      });
    } else {
      return this.update(commentId, {
        likes: {
          push: userId,
        },
      });
    }
  }

  async toggleDislike(userId: string, commentId: string) {
    const comment = await this.get(commentId);

    if (comment.dislikes.includes(userId)) {
      return this.update(commentId, {
        dislikes: {
          set: comment.dislikes.filter((it) => it !== userId),
        },
      });
    } else {
      return this.update(commentId, {
        dislikes: {
          push: userId,
        },
      });
    }
  }

  getAllPaginated(skip: number, take: number, postId?: string) {
    return this.prisma.comment.findMany({
      where: {
        postId,
      },
      skip,
      take,
      orderBy: {
        date: "desc",
      },
    });
  }
}
