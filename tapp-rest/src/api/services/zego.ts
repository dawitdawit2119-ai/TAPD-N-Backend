import mongoose from 'mongoose';
import {
  startStream as ZegoStartStream,
  stopStream as ZegoStopStream,
  getRecording as ZegoGetRecording,
} from '@libs';

export async function startStream(data: any) {
  const roomID = data?.room_id;

  console.log('ZEGO START INCOMING: ', roomID);

  //roomID should be UUID, validate with regex
  const uuidRegex =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  if (!uuidRegex.test(roomID)) {
    throw new Error('Invalid room ID');
  }

  await mongoose.connection.db
    .collection('Post')
    .updateOne({streamingID: roomID}, {$set: {isStreamLive: true}});

  const response: any = await ZegoStartStream(roomID);

  if (response && response?.Data?.TaskId) {
    await mongoose.connection.db
      .collection('Post')
      .updateOne(
        {streamingID: roomID},
        {$set: {taskID: response?.Data?.TaskId}},
      );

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
    setTimeout(async () => {
      const response: any = await ZegoGetRecording(post['taskID']);
      if (response?.Data?.RecordFiles?.at(0)?.FileUrl) {
        const recordingUrl = response?.Data?.RecordFiles?.at(0)?.FileUrl;
        console.log('Recording available: ', recordingUrl);
        await mongoose.connection.db
          .collection('Post')
          .updateOne({streamingID: roomID}, {$set: {recordingUrl}});
      }
    }, 30000);

    return response;
  }

  return null;
}

export async function postRecording(data: any) {
  console.log('postRecording: ', JSON.stringify(data, null, 2));
  return data;
}
