"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { useUser } from "@/hooks/useUser";
import { Artists, Song } from "@/types";
import Image from "next/image";
import { twMerge } from "tailwind-merge";
import LikeButton from "@/components/LikeButton";
import PlayButton from "@/components/PlayButton";
import styles from "./MediaItem.module.css";

interface MediaSearchProps {
  data: Song;
  artists: Artists | null;
  className?: string;
  onClick: (id: string) => void;
}

const MediaSearch: React.FC<MediaSearchProps> = ({
  data,
  artists,
  className,
  onClick,
}) => {
  const { user } = useUser();
  const songImagePath = useLoadSongImage(data);
  const artistImagePath =
    useLoadArtistImage(artists || null) || "/img/default-artist.png";

  const handleClick = () => onClick(data.id);

  const artistName = artists?.author || artists?.name || "Unknown Artist";
  const songTitle = data.title || data.name || "Unknown Title";

  return (
    <div onClick={handleClick} className={twMerge(styles.container, className)}>
      <div className={styles.imageWrapper}>
        <Image
          src={songImagePath || "/img/liked.png"}
          alt={songTitle}
          fill
          className="object-cover"
        />
        <div className={styles.playButtonWrapper}>
          <PlayButton />
        </div>
      </div>
      <div className={styles.titleSection}>
        <p className={styles.title}>{songTitle}</p>
        <p className={styles.artistName}>{artistName}</p>
      </div>
      {user && <LikeButton songId={data.id} />}
    </div>
  );
};

export default MediaSearch;
