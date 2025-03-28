// import {mongoose} from 'mongoose';

export async function startStream(data: any) {
  console.log('startStream: ', JSON.stringify(data, null, 2));
  // await mongoose.connection.db
  //   .collection('posts')
  //   .updateOne({postId: data.postId}, {$set: {isStreamLive: true}});
  return data;
}

export async function stopStream(data: any) {
  console.log('stopStream: ', JSON.stringify(data, null, 2));
  // await mongoose.connection.db
  //   .collection('posts')
  //   .updateOne({postId: data.postId}, {$set: {isStreamLive: false}});
  return data;
}

export async function postRecording(data: any) {
  console.log('postRecording: ', JSON.stringify(data, null, 2));
  return data;
}
