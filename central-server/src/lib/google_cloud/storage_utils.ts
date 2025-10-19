import { Storage } from "@google-cloud/storage";
import { FileUpload } from "graphql-upload";
import randomstring from "randomstring";
import { FileData } from "../../data/models/file_data";
// import path = require("path");
// import admin = require("firebase-admin");
import path from "path";
import admin from "firebase-admin";
import { Base64Content } from "../../data/models/base64_content";
import { ADMIN_CREDENTIALS } from "../../constants";

export async function generateSignedUrl(filePath: string) {
  const storage = new Storage({ credentials: ADMIN_CREDENTIALS });

  const [url] = await storage
    .bucket("social-standard.appspot.com")
    .file(filePath)
    .getSignedUrl({
      version: "v2",
      action: "read",
      expires: Date.now() + 1000 * 60 * 24 * 365 * 50, // 50 años
    });

  console.log({ url });

  return url;
}

export async function saveFile(
  upload: Promise<FileUpload>,
  directoryPath: string
): Promise<Omit<FileData, "id">> {
  const file = await upload;

  const newFileName = randomstring.generate(64);
  const fileBasename = path.parse(file.filename);
  const storageFilePath = path.join(
    directoryPath,
    `${newFileName}${fileBasename.ext}`
  );

  return new Promise((resolve, reject) => {
    try {
      const uploadStream = admin
        .storage()
        .bucket("social-standard.appspot.com")
        .file(storageFilePath)
        .createWriteStream();
      const readStream = file.createReadStream();

      readStream.pipe(uploadStream);

      uploadStream.on("finish", async () => {
        const signedUrl = await generateSignedUrl(storageFilePath);
        resolve({
          url: signedUrl,
          contentType: file.mimetype,
        });
      });
    } catch (e) {
      console.log({ e });
      reject(e);
    }
  });
}

export async function saveBase64File(
  file: Base64Content,
  directoryPath: string
): Promise<Omit<FileData, "id">> {
  const newFileName = randomstring.generate(64);

  const storageFilePath = path.join(
    directoryPath,
    `${newFileName}${file.extention}`
  );

  return new Promise((resolve, reject) => {
    try {
      const stream = require("stream");
      const bufferStream = new stream.PassThrough();
      const data = file.base64Data.replace(/^data:([A-Za-z-+\/]+);base64,/, "");
      bufferStream.end(Buffer.from(data, "base64"));

      bufferStream
        .pipe(
          admin
            .storage()
            .bucket("social-standard.appspot.com")
            .file(storageFilePath)
            .createWriteStream({
              contentType: file.contentType,
            })
        )
        .on("finish", async () => {
          const signedUrl = await generateSignedUrl(storageFilePath);
          resolve({
            url: signedUrl,
            contentType: file.contentType,
          });
        });
    } catch (e) {
      console.log({ e });
      reject(e);
    }
  });
}
