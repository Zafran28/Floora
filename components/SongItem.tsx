//appp/components/SongItem.tsx

"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { Artists, Song } from "@/types";
import Image from "next/image";
import PlayButton from "./PlayButton";
import styles from "./SongItem.module.css";

interface SongItemProps {
  data: Song;
  artists: Artists;
  onClick: (id: string) => void;
}

const SongItem: React.FC<SongItemProps> = ({ data, artists, onClick }) => {
  const songImagePath = useLoadSongImage(data);
  const artistsImagePath = useLoadArtistImage(artists);

  const handleClick = () => {
    if (onClick) onClick(data.id);
  };

  return (
    <div onClick={handleClick} className={`${styles.container} group`}>
      <div className={styles.imageWrapper}>
       
       <Image
          src={songImagePath || "/img/liked.png"}
          alt={data.title}
          fill
          priority
          className="object-contain rounded-lg bg-black"
        />
      </div>

      <div className={styles.info}>
        <p className={styles.title}>{data.title}</p>
        <div className={styles.artist}>
          <p className={styles.artistName}>
            {artists?.author || "Unknown Artist"}
          </p>
        </div>
      </div>

      <div
        className={styles.playButton}
        onClick={(e) => {
          e.stopPropagation();
          onClick(data.id);
        }}
      >
        <PlayButton />
      </div>
    </div>
  );
};

export default SongItem;
