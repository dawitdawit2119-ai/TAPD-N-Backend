import mongoose from 'mongoose';
import {
  startStream as ZegoStartStream,
  stopStream as ZegoStopStream,
  getRecording as ZegoGetRecording,
} from '@libs';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function startStream(data: any) {
  const roomID = data?.room_id;

  console.log('ZEGO START INCOMING: ', roomID);

  //roomID should be UUID, validate with regex
  const uuidRegex =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  if (!uuidRegex.test(roomID)) {
    console.log('Invalid room ID format');
    throw new Error('Invalid room ID');
  }

  console.log('Marking stream as live in DB');

  await wait(2000); //wait for 2 seconds to ensure DB is updated before starting stream

  await mongoose.connection.db
    .collection('Post')
    .updateOne(
      {streamingID: roomID},
      {$set: {isStreamLive: true, taskID: null, recordingUrl: null}},
    );

  const response: any = await ZegoStartStream(roomID);

  console.log('ZEGO START RESPONSE: ', JSON.stringify(response, null, 2));

  if (response && response?.Data?.TaskId) {
    const taskIDResponse = await mongoose.connection.db
      .collection('Post')
      .updateOne(
        {streamingID: roomID},
        {$set: {taskID: response?.Data?.TaskId}},
      );

    console.log('Task ID saved to DB', taskIDResponse);
    console.log('Recording started', response?.Data?.TaskId);
  }

  return response;
}

export async function stopStream(data: any) {
  const roomID = data?.room_id;

  console.log('ZEGO STOP INCOMING: ', roomID);

  //roomID should be UUID, validate with regex
  const uuidRegex =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  if (!uuidRegex.test(roomID)) {
    throw new Error('Invalid room ID');
  }

  await mongoose.connection.db
    .collection('Post')
    .updateOne({streamingID: roomID}, {$set: {isStreamLive: false}});

  const post = await mongoose.connection.db
    .collection('Post')
    .findOne({streamingID: roomID});

  if (!post) {
    throw new Error('Post not found');
  }

  if (post['taskID']) {
    const response: any = await ZegoStopStream(post['taskID']);
    console.log('Recording stopped: ', post['taskID']);

    //check recording status after 30 seconds
    const checkRecording = async (attempts: number) => {
      if (attempts <= 0) {
        console.log('Recording not available after multiple attempts');
        return;
      }

      const response: any = await ZegoGetRecording(post['taskID']);
      if (response?.Data?.RecordFiles?.at(0)?.FileUrl) {
        const recordingUrl = response?.Data?.RecordFiles?.at(0)?.FileUrl;
        console.log('Recording available: ', recordingUrl);
        await mongoose.connection.db
          .collection('Post')
          .updateOne({streamingID: roomID}, {$set: {recordingUrl}});
      } else {
        console.log('Recording not available yet, retrying...');
        setTimeout(() => checkRecording(attempts - 1), 30000);
      }
    };

    checkRecording(4); // Check every 30 seconds, up to 4 attempts (2 minutes)

    return response;
  }

  return null;
}

export async function postRecording(data: any) {
  console.log('postRecording: ', JSON.stringify(data, null, 2));
  return data;
}
