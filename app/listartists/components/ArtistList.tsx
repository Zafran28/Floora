//app/listartists/components/ArtistList.tsx

"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types";
import Image from "next/image";

interface ArtistListProps {
  data: Artists;
  className?: string;
  onClick: (id: string) => void;
}

const ArtistList: React.FC<ArtistListProps> = ({ data, onClick }) => {
  const imagePath = useLoadArtistImage(data);

  const handleClick = () => {
    console.log("Artist clicked:", data.id);
    onClick(data.id);
  };

  return (
    <div
      onClick={handleClick}
      className="relative group flex flex-col items-center justify-center rounded-md overflow-hidden gap-4 bg-neutral-400/5 hover:bg-neutral-400/10 transition py-2 cursor-pointer"
    >
      <div className="relative aspect-square w-60 h-60 rounded-md overflow-hidden bg-neutral-400/5">
        {imagePath ? (
          <Image
            src={imagePath}
            alt={data.name || "artist"}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full w-full text-gray-400">
            Loading...
          </div>
        )}
      </div>

      {/* Title Section */}
      <div className="flex flex-col items-start justify-start gap-y-2">
        <span className="text-white text-lg font-semibold">{data.name}</span>
      </div>
    </div>
  );
};

export default ArtistList;
