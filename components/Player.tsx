"use client";

import useGetSongById from "@/hooks/useGetSongById";
import useLoadSong from "@/hooks/useLoadSong";
import usePlayer from "@/hooks/usePlayer";
import PlayerContent from "./PlayerContent";

const Player = () => {
  const player = usePlayer();
  const { song } = useGetSongById(player.activeId);

  const songUrl = useLoadSong(song ?? null); // ✅ aman, hook selalu dipanggil

  if (!song || !songUrl || !player.activeId) {
    return null;
  }

  return (
    <div className="fixed bottom-0 bg-black backdrop-shadow-md w-full py-1 px-1">
      <PlayerContent song={song} songUrl={songUrl} key={songUrl} songs={[]} />
    </div>
  );
};

export default Player;
