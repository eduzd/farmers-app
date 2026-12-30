import React from "react";
import { RTCView } from "react-native-webrtc";

/** One person's camera picture in a video call (phone). */
export function CallVideoView({ stream, mirror, style }: { stream: any; mirror?: boolean; style?: any }) {
  if (!stream) return null;
  return <RTCView streamURL={stream.toURL()} mirror={!!mirror} objectFit="cover" style={style} />;
}
