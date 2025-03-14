export type PayloadMessage = {
  message: string;
  userId?: string;
  username?: string;
};

export type PayloadSendOffer = {
  offer: Offer;
  targetSocketId: string;
};

export type PayloadSendAnswer = {
  answer: Answer;
  targetSocketId: string;
}

export type PayloadIceCandidate = {
  candidate: RTCIceCandidate;
  targetSocketId: string;
};

export type Offer = {
  sdp: string;
  type: "offer";
};

export type Answer = {
  sdp: string;
  type: "answer";
};
