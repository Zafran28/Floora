// app/components/SongListItem.tsx
"use client";

import { FC } from "react";
import { Song, Artists } from "@/types";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { twMerge } from "tailwind-merge";
import PlayButton from "@/components/PlayButton";
import LikeButton from "@/components/LikeButton";
import usePlayer from "@/hooks/usePlayer";

interface SongListItemProps {
  data: Song;
  artists: Artists | null;
  className?: string;
  onClick?: (songId: string) => void; // optional callback
}

const SongListItem: FC<SongListItemProps> = ({ data, artists, className, onClick }) => {
  const player = usePlayer();
  const songImagePath = useLoadSongImage(data);

  // Klik item lagu
  const handleClick = () => {
    // update player
    player.setId(data.id);

    // panggil callback parent
    if (onClick) onClick(data.id);
  };

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        "group flex w-full items-center justify-start px-4 py-2 rounded-md bg-neutral-500/20 hover:bg-neutral-500/50 cursor-pointer transition gap-4",
        className
      )}
    >
      {/* Cover Lagu */}
      <div className="relative w-20 h-20 rounded-md overflow-hidden bg-black flex items-center justify-center">
        {data.image_uri ? (
          <img
            src={data.image_uri}
            alt={data.title || "Song cover"}
            className="w-20 h-20 object-cover rounded-md"
          />
        ) : (
          <div className="w-20 h-20 bg-gray-700 flex items-center justify-center rounded-md">
            <span className="text-gray-400 text-xs">No Image</span>
          </div>
        )}

        {/* PlayButton muncul saat hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
          <PlayButton onClick={(e) => { e.stopPropagation(); player.setId(data.id); }} />
        </div>
      </div>

      {/* Judul & Artis */}
      <div className="flex flex-col items-start justify-center flex-1 min-w-0">
        <p className="truncate text-sm font-semibold text-white">{data.title}</p>
        <p className="truncate text-xs text-gray-400">{artists?.author || "Unknown Artist"}</p>
      </div>

      {/* Tombol Like */}
      <div className="ml-auto flex items-center gap-2">
        <LikeButton songId={data.id} />
      </div>
    </div>
  );
};

export default SongListItem;
