
"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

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

    let active = true;

    const fetchStats = async () => {
      try {
        const { data, error } = await supabase
          .from("user_song_tracking")
          .select("user_id")
          .eq("song_id", songId);

        if (!active) return;

        if (error) {
          console.error("[Song Tracking] Fetch error:", error);
          return;
        }

        const records = data ?? [];
        const unique = new Set(records.map((item) => item.user_id));

        setStreams(records.length);
        setUniqueUsers(unique.size);
      } catch (error) {
        if (active) {
          console.error("[Song Tracking] Unexpected error:", error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    setLoading(true);
    void fetchStats();

    // Buat channel baru untuk lagu ini.
    const channelName = `song_tracking_${songId}_${Math.random()
      .toString(36)
      .slice(2)}`;

    const channel = supabase.channel(channelName);

    // WAJIB: daftarkan callback sebelum subscribe.
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "user_song_tracking",
        filter: `song_id=eq.${songId}`,
      },
      () => {
        if (active) {
          void fetchStats();
        }
      }
    );

    // Subscribe setelah semua callback didaftarkan.
    channel.subscribe((status, error) => {
      if (!active) return;

      if (status === "SUBSCRIBED") {
        console.info("[Song Tracking] Connected:", channelName);
      }

      if (status === "CHANNEL_ERROR") {
        console.error("[Song Tracking] Channel error:", error);
      }

      if (status === "TIMED_OUT") {
        console.error("[Song Tracking] Timed out:", error);
      }

      if (status === "CLOSED") {
        console.warn("[Song Tracking] Channel closed:", channelName);
      }
    });

    return () => {
      active = false;

      void supabase.removeChannel(channel).catch((error) => {
        console.error("[Song Tracking] Cleanup error:", error);
      });
    };
  }, [songId, supabase]);

  return { streams, uniqueUsers, loading };
}
