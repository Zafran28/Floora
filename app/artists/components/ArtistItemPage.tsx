"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types";
import Image from "next/image";
import { useRouter } from "next/router";

interface ArtistItemProps {
  data: Artists;
  className?: string;
  onClick: (id: string) => void; // Make sure this function handles stopping and starting the song
}

const ArtistItem: React.FC<ArtistItemProps> = ({ data, onClick }) => {
  const imagePath = useLoadArtistImage(data);

  const handleClick = (id: string) => {
    console.log(id);
    onClick(data.id);
  };

  return (
    <div
      onClick={() => handleClick(data.id)}
      className="realtive group flex flex-col item-center justify-center rounded-md overflow-hidden gap-4 bg-neutral-400/5  hover:bg-neutral-400/5 transition py-2"
    >
      <div className="relative aspect-square w-46 h-46 rounded-full overflow-hidden bg-neutral-400/5">
      {imagePath && (
        <Image
          src={imagePath}
          alt={data.name || "artist"}
          fill
        />
      )}
      </div>

      {/* Title Section */}
      <div className="flex flex-col items-start justify-start gap-y-2">
        <h1 className="w-full truncate font-semibold">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{data.description}
        </h1>
        <h2 className="w-full truncate font-semibold">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{data.author}
        </h2>
      </div>
    </div>
  );
};

export default ArtistItem;
