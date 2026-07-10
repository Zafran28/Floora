"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { useUser } from "@/hooks/useUser";
import { Artists, Song } from "@/types";
import Image from "next/image";
import { twMerge } from "tailwind-merge";
import LikeButton from "@/components/LikeButton";
import PlayButton from "@/components/PlayButton"; // Impor PlayButton

interface MediaFavoritesProps {
  data: Song;
  artists: Artists;
  className?: string;
  onClick: (id: string) => void;
}

const MediaFavorites: React.FC<MediaFavoritesProps> = ({
  data,
  artists,
  className,
  onClick,
}) => {
  const songImagePath = useLoadSongImage(data);
  const artistsImagePath = useLoadArtistImage(artists);

  const { user } = useUser();

  const handleClick = () => {
    if (onClick) {
      return onClick(data.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        "flex w-full items-center justify-start px-4 py-2 rounded-md bg-neutral-500/50 drop-shadow-md gap-4 cursor-pointer opacity-75 hover:opacity-100 group",
        className
      )}
    >
      <div className="aspect-square w-12 h-12 rounded-md overflow-hidden relative">
        <Image
          src={songImagePath || "/public/img/liked.png"}
          alt={data.title}
          fill
          className="object-cover"
        />
      </div>

      {/* Title Section */}
      <div className="flex flex-col items-start justify-start">
        <p className="w-full truncate font-semibold mb-0">{data.title}</p>
        <p className="flex flex-col items-start justify-start font-sans mt-0">
         {artists.author}
        </p>
      </div>

      {/* Button Section */}
      <div className="ml-auto flex items-center gap-2">
        <PlayButton /> {/* PlayButton di sini */}
        {user && <LikeButton songId={data.id} />} {/* LikeButton di sini */}
      </div>
    </div>
  );
};

export default MediaFavorites;
