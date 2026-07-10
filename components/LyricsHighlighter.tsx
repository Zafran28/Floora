"use client";

import React, { useEffect, useRef, useState } from "react";

interface Word {
  text: string;
  start_ms: number;
  end_ms: number;
}

interface Line {
  id: string;
  words: Word[];
}

interface LyricsProps {
  lines: Line[];
  audioSrc: string;
}

const LyricsHighlighter: React.FC<LyricsProps> = ({ lines, audioSrc }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime * 1000); // convert ke ms

    audio.addEventListener("timeupdate", updateTime);
    return () => {
      audio.removeEventListener("timeupdate", updateTime);
    };
  }, []);

  return (
    <div>
      <audio ref={audioRef} src={audioSrc} controls />

      <div className="lyrics mt-4 space-y-2">
        {lines.map((line) => (
          <p key={line.id} className="text-white text-lg">
            {line.words.map((word, idx) => {
              const isActive =
                currentTime >= word.start_ms && currentTime <= word.end_ms;

              return (
                <span
                  key={idx}
                  style={{
                    color: isActive ? "#00ff00" : "#fff",
                    transition: "color 0.1s linear",
                    marginRight: 4,
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </div>
  );
};

export default LyricsHighlighter;
