"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types";
import Image from "next/image";
import { useRouter } from "next/router";

interface ArtistsListPageProps {
  data: Artists;
  className?: string;
  onClick: (id: string) => void; // Make sure this function handles stopping and starting the song
}

const ArtistsListPage: React.FC<ArtistsListPageProps> = ({ data, onClick }) => {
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
      <div className="relative aspect-square w-40 h-40  rounded-md overflow-hidden bg-neutral-400/5">
        <Image
                    src={imagePath}
                    alt={data.name || "artist"}
                    fill
                    className="object-cover"
                  />
      </div>

      {/* Title Section */}
      <div className="flex flex-col items-start justify-start gap-y-2">artists</div>
    </div>
  );
};

export default ArtistsListPage;
