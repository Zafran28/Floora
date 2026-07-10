

"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface AudioContextType {
  currentAudio: any | null;
  setCurrentAudio: (audio: any | null) => void;
}

const AudioContext = createContext<AudioContextType>({
  currentAudio: null,
  setCurrentAudio: () => {},
});

export const AudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentAudio, setCurrentAudio] = useState<any | null>(null);

  return (
    <AudioContext.Provider value={{ currentAudio, setCurrentAudio }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => useContext(AudioContext);
