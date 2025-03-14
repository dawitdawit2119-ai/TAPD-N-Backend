import { Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class ChatRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.ChatCreateInput) {
    return this.prisma.chat.create({
      data,
    });
  }

  getAll(userId?: string) {
    return this.prisma.chat.findMany({
      where: {
        userIds: {
          has: userId,
        },
      },
      orderBy: {
        lastMessageDate: "desc",
      },
    });
  }

  getByParticipants(participants: string[]) {
    return this.prisma.chat.findFirst({
      where: {
        userIds: {
          hasEvery: participants,
        },
      },
    });
  }

  get(chatId: string) {
    return this.prisma.chat.findUnique({
      where: {
        chatId,
      },
    });
  }

  async sendMessage(
    chatId: string,
    data: Prisma.ChatMessageCreateWithoutChatInput
  ) {
    return this.prisma.chatMessage
      .create({
        data: {
          ...data,
          Chat: {
            connect: {
              chatId,
            },
          },
        },
      })
      .then(async (res) => {
        await this.prisma.chat.update({
          where: {
            chatId: res.chatId,
          },
          data: {
            lastMessageDate: res.date,
          },
        });
        return res;
      });
  }

  messageCount(chatId: string) {
    return this.prisma.chatMessage.count({
      where: {
        chatId,
      },
    });
  }

  messages(chatId: string, skip: number, take: number) {
    return this.prisma.chatMessage.findMany({
      where: {
        chatId,
      },
      take,
      skip,
      orderBy: {
        date: "desc",
      },
    });
  }
}
