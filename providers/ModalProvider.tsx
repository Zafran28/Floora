"use client";

import { useEffect, useState, ReactNode } from "react";
import AuthModal from "@/components/AuthModal";
import ArtistModal from "@/components/ArtistModal";
import SongModal from "@/components/SongModal";

interface ModalProviderProps {
  children: ReactNode;
}

const ModalProvider = ({ children }: ModalProviderProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <>
      <AuthModal />
      <ArtistModal />
      <SongModal />
      {children} {/* <- Ini penting supaya children ditampilkan */}
    </>
  );
};

export default ModalProvider;
