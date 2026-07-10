"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import useLoadSongImage from "@/hooks/useLoadSongImage";
import { useUser } from "@/hooks/useUser";
import LikeButton from "./LikeButton";
import { Artists, Song } from "@/types";
import Image from "next/image";
import { twMerge } from "tailwind-merge";

interface MediaItemProps {
  className?: string;
  onClick: (id: string) => void;
  artists?: Artists | null;
  data: Song;
  isActive?: boolean;
}

const MediaItem: React.FC<MediaItemProps> = ({
  data,
  artists: initialArtists = null,
  className,
  onClick,
  isActive,
}) => {
  const supabase = useSupabaseClient();
  const songImagePath = useLoadSongImage(data);
  const [artist, setArtist] = useState<Artists | null>(initialArtists);
  const [streams, setStreams] = useState<number>(0);
  const [uniqueUsers, setUniqueUsers] = useState<number>(0);
  const { user } = useUser();

  // 🔹 Fetch artist
  useEffect(() => {
    if (!artist && data.artist_id) {
      supabase
        .from("artists")
        .select("*")
        .eq("id", data.artist_id)
        .single()
        .then(({ data: artistData }) => {
          if (artistData) setArtist(artistData);
        });
    }
  }, [artist, data.artist_id, supabase]);

  // 🔹 Fetch stats dari RPC
  const fetchGlobalStats = async () => {
    if (!data.id) return;

    const { data: stats, error } = await supabase.rpc(
      "get_song_stats_for_song_int",
      { song_id_input: Number(data.id) }
    );

    if (error) {
      console.log("RPC ERROR:", error.message);
      return;
    }

    if (stats) {
      setStreams(Number(stats.total_streams || 0));
      setUniqueUsers(Number(stats.unique_users || 0));
    }
  };

  // 🔹 Real-time
  useEffect(() => {
    fetchGlobalStats();

    let timer: ReturnType<typeof setTimeout> | null = null;

    const channel = supabase
      .channel(`track_${data.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_song_tracking",
          filter: `song_id=eq.${data.id}`,
        },
        () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => {
            fetchGlobalStats();
            timer = null;
          }, 200);
        }
      )
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [data.id]);

  // 🔹 Insert tracking (stream + listener)
  const handleTracking = async () => {
    if (!user) return; // user harus login

    await supabase.from("user_song_tracking").insert({
      user_id: user.id,
      song_id: Number(data.id),
    });
  };

  const handleClick = () => {
    handleTracking();
    onClick(data.id);
  };

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        "flex w-full items-center justify-start px-4 py-2 rounded-md drop-shadow-md gap-4 cursor-pointer opacity-75 hover:opacity-100 transition-all",
        isActive ? "bg-green-500 text-white" : "bg-neutral-500/50 text-white",
        className
      )}
    >
      {/* Cover */}
      <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0">
        {songImagePath && (
          <Image
            src={songImagePath}
            alt={data.title || "Song image"}
            fill
            className="object-cover"
          />
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col justify-center truncate w-full">
        <p className="truncate font-semibold text-sm">{data.title}</p>
        <p className="truncate text-xs text-neutral-300">
          {artist?.author ?? "Unknown Artist"}
        </p>

        <p className="text-xs text-neutral-300">
          {streams} streams • {uniqueUsers} listeners
        </p>
      </div>

      {user && <LikeButton songId={data.id} />}
    </div>
  );
};

export default MediaItem;
