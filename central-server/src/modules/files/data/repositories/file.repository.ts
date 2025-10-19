import { FileData, Prisma, PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";

@Injectable()
export class FileRepository {
  constructor(private prisma: PrismaClient) {}

  async attachProfilePicture(userId: string, data: Prisma.FileDataCreateInput) {
    try {
      console.log("Updating profile pic for user: ", userId);
      return this.prisma.fileData
        .create({
          data,
        })
        .then(async (res) => {
          console.log("File data created: ", res);
          await this.prisma.user.update({
            where: {
              uid: userId,
            },
            data: {
              profilePictureId: res.id,
            },
          });
          console.log("Profile pic id updated");
          return res;
        });
    } catch (e) {
      console.log("Error attaching profile picture:", e);
      throw e;
    }
  }

  addMany(data: Prisma.FileDataCreateInput[]) {
    return this.prisma.$transaction(
      data.map((file) => this.prisma.fileData.create({ data: file }))
    );
  }

  get(id: string) {
    return this.prisma.fileData.findUnique({
      where: {
        id,
      },
    });
  }

  getAllIn(ids: string[]) {
    return this.prisma.fileData.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }
}
