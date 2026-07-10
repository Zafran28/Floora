"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "@/hooks/useUser";
import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { Artists, Song } from "@/types";
import Image from "next/image";
import { twMerge } from "tailwind-merge";
import LikeButton from "@/components/LikeButton";
import styles from "./PlayerContent.module.css";

interface MediaItemProps {
  data: Song;
  artists?: Artists | null;
  className?: string;
  onClick: (id: string) => void;
}

const MediaItem: React.FC<MediaItemProps> = ({
  data,
  artists: initialArtists = null,
  className,
  onClick,
}) => {
  const supabase = useSupabaseClient();
  const songImagePath = useLoadSongImage(data);
  const [artist, setArtist] = useState<Artists | null>(initialArtists);

  // 🔥 selalu panggil hook (tidak conditional)
  const artistImagePath =
    useLoadArtistImage(artist) || "/img/default-artist.png";

  const { user } = useUser();

  // fetch artist kalau props kosong
  useEffect(() => {
    if (!artist && data.artist_id) {
      const fetchArtist = async () => {
        const { data: artistData, error } = await supabase
          .from("artists")
          .select("*")
          .eq("id", data.artist_id)
          .single();

        if (!error && artistData) {
          setArtist(artistData);
        }
      };
      fetchArtist();
    }
  }, [artist, data.artist_id, supabase]);

  const handleClick = () => {
    onClick?.(data.id);
  };

  const artistName = artist?.author || "Unknown Artist";

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        "flex w-full items-center justify-start px-4 py-2 rounded-md bg-neutral-500/50 drop-shadow-md gap-4 cursor-pointer opacity-75 hover:opacity-100",
        className
      )}
    >
      <div className={styles["media-item-lirik"]}>
        <div className={styles["media-item-lirik-text"]}>
          <p className={styles["media-item-lirik-title"]}>
            {data.title || "Unknown Title"}
          </p>
          <p className={styles["artist-author"]}>{artistName}</p>
        </div>
        <Image
          src={songImagePath || "/img/liked.png"}
          alt={data.title || "Song image"}
          width={100}
          height={100}
          className="object-cover rounded-md"
        />
      </div>
      {user && <LikeButton songId={data.id} />}
    </div>
  );
};

export default MediaItem;
