
"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

// Counter global agar tidak kembali ke awal saat komponen dibuat ulang
let realtimeChannelCounter = 0;

export function useSongStreamsRealtime(songId: number) {
  const supabase = useSupabaseClient();

  const [streams, setStreams] = useState(0);
  const [uniqueUsers, setUniqueUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!songId) {
      setStreams(0);
      setUniqueUsers(0);
      setLoading(false);
      return;
    }

    let isActive = true;

    const fetchStats = async () => {
      try {
        const { data, error } = await supabase
          .from("user_song_tracking")
          .select("user_id")
          .eq("song_id", songId);

        if (!isActive) return;

        if (error) {
          console.error("Failed to fetch streams:", error);
          return;
        }

        if (data) {
          setStreams(data.length);

          const unique = new Set(data.map((item) => item.user_id));
          setUniqueUsers(unique.size);
        }
      } catch (error) {
        if (isActive) {
          console.error("Unexpected fetch error:", error);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    setLoading(true);
    fetchStats();

    // Identitas unik lintas instance komponen
    realtimeChannelCounter += 1;

    const channelName =
      `song_tracking_${songId}_${Date.now()}_${realtimeChannelCounter}`;

    // Daftarkan listener sebelum subscribe
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_song_tracking",
          filter: `song_id=eq.${songId}`,
        },
        () => {
          if (isActive) {
            fetchStats();
          }
        }
      );

    channel.subscribe((status) => {
      if (status === "CHANNEL_ERROR") {
        console.error("Realtime channel error:", channelName);
      }

      if (status === "TIMED_OUT") {
        console.error("Realtime channel timed out:", channelName);
      }
    });

    return () => {
      isActive = false;

      void supabase.removeChannel(channel).catch((error) => {
        console.error("Channel cleanup error:", error);
      });
    };
  }, [songId, supabase]);

  return { streams, uniqueUsers, loading };
}
