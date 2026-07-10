// app/artists/components/ArtistItem.tsx
"use client";

import React from "react";
import Image from "next/image";
import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types";

interface ArtistItemProps {
  data: Artists;
  className?: string;
  onClick: (id: string) => void;
}

const ArtistItem: React.FC<ArtistItemProps> = ({ data, onClick, className = "" }) => {
  // useLoadArtistImage should return a string URL or ""/null while loading — handle both
  const imagePath = useLoadArtistImage(data) || null;

  const handleClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onClick(data.id);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative group flex flex-col items-center justify-center rounded-md overflow-hidden gap-4 bg-neutral-400/5 hover:bg-neutral-400/5 transition py-2 ${className}`}
    >
      <div className="relative aspect-square w-46 h-46 rounded-full overflow-hidden bg-neutral-400/5">
        {imagePath ? (
          <Image
            src={imagePath}
            alt={(data.author && `${data.author} profile`) || "artist"}
            fill
            className="object-cover"
            // priority optional, remove if you don't want to preload many images
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-200/30 text-sm text-neutral-400">
            No Image
          </div>
        )}
      </div>

      {/* Title Section */}
      <div className="flex w-full flex-col items-start justify-start gap-y-2 px-2">
        <h1 className="w-full truncate font-semibold text-sm">
          {data.description || "No description"}
        </h1>
        <h2 className="w-full truncate text-xs text-neutral-500">
          {data.author || "Unknown Artist"}
        </h2>
      </div>
    </button>
  );
};

export default ArtistItem;
