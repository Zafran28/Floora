"use client";

import React, { useEffect, useRef } from "react";
import { useAudio } from "@/context/AudioContext";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  controls?: boolean; // ✅ FIX ERROR INI
  preload?: "auto" | "metadata" | "none";
  className?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  poster,
  autoPlay = false,
  controls = true,
  preload = "metadata",
  className,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { setCurrentAudio } = useAudio();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      // pause audio lain (kalau ada)
      setCurrentAudio(video);
    };

    const handlePause = () => {
      setCurrentAudio(null);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, [setCurrentAudio]); // ✅ IMPORTANT: jangan pakai currentAudio

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay={autoPlay}
      controls={controls}
      preload={preload}
      className={className}
    />
  );
};

export default VideoPlayer;