import React, { useEffect, useRef } from "react";

/** One person's camera picture in a video call (browser). */
export function CallVideoView({ stream, mirror, style }: { stream: any; mirror?: boolean; style?: any }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream || null;
    if (stream) void el.play().catch(() => {});
  }, [stream]);
  if (!stream) return null;
  const flat = Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean));
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={!!mirror}
      style={{ ...flat, objectFit: "cover", transform: mirror ? "scaleX(-1)" : undefined }}
    />
  );
}
