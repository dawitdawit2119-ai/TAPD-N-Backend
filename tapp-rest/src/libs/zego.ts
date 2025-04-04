import axios from 'axios';
import {Config} from '@config';
import CryptoJS from 'crypto-js';

const BASE_URL = 'https://cloudrecord-api.zego.im';

const zegoApi = axios.create({
  baseURL: BASE_URL,
});

const createSignature = () => {
  function GenerateUASignature(
    appId: string,
    signatureNonce: string,
    serverSecret: string,
    timeStamp: string,
  ) {
    const str = appId + signatureNonce + serverSecret + timeStamp;
    const text = CryptoJS.enc.Utf8.parse(str);
    const hashText = CryptoJS.MD5(text).toString();
    return hashText;
  }

  let signatureNonce = '';
  for (let i = 0; i < 16; i++) {
    signatureNonce += Math.floor(Math.random() * 16).toString(16);
  }

  const appId = Config.ZEGO.APP_ID;
  const serverSecret = Config.ZEGO.APP_SECRET;
  const timeStamp = Math.round(Date.now() / 1000);
  const signature = GenerateUASignature(
    appId,
    signatureNonce,
    serverSecret,
    timeStamp.toString(),
  );

  return {signature, signatureNonce, timeStamp};
};

export const startStream = async (roomID: string) => {
  try {
    const {signature, signatureNonce, timeStamp} = createSignature();
    const queryParams = {
      Action: 'StartRecord',
      AppId: Config.ZEGO.APP_ID,
      Signature: signature,
      SignatureNonce: signatureNonce,
      SignatureVersion: '2.0',
      Timestamp: timeStamp.toString(),
      IsTest: '1',
    };
    const searchParams = new URLSearchParams(queryParams).toString();
    const body = {
      RoomId: roomID,
      RecordInputParams: {
        RecordMode: 1,
        StreamType: 3,
      },
      StorageParams: {
        Vendor: 1,
        Region: Config.AWS.REGION,
        Bucket: Config.AWS.BUCKET,
        AccessKeyId: Config.AWS.ACCESS_KEY_ID,
        AccessKeySecret: Config.AWS.ACCESS_KEY_SECRET,
      },
    };
    const response = await zegoApi.post(`?${searchParams}`, body);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const stopStream = async (taskID: string) => {
  try {
    const {signature, signatureNonce, timeStamp} = createSignature();
    const queryParams = {
      Action: 'StopRecord',
      AppId: Config.ZEGO.APP_ID,
      Signature: signature,
      SignatureNonce: signatureNonce,
      SignatureVersion: '2.0',
      Timestamp: timeStamp.toString(),
      IsTest: '1',
    };
    const searchParams = new URLSearchParams(queryParams).toString();
    const body = {
      TaskId: taskID,
    };
    const response = await zegoApi.post(`?${searchParams}`, body);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getRecording = async (taskID: string) => {
  try {
    const {signature, signatureNonce, timeStamp} = createSignature();
    const queryParams = {
      Action: 'DescribeRecordStatus',
      AppId: Config.ZEGO.APP_ID,
      Signature: signature,
      SignatureNonce: signatureNonce,
      SignatureVersion: '2.0',
      Timestamp: timeStamp.toString(),
      IsTest: '1',
    };
    const searchParams = new URLSearchParams(queryParams).toString();
    const body = {
      TaskId: taskID,
    };
    const response = await zegoApi.post(`?${searchParams}`, body);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
