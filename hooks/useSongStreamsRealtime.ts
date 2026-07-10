"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

export function useSongStreamsRealtime(songId: number) {
  const supabase = useSupabaseClient();

  const [streams, setStreams] = useState(0);
  const [uniqueUsers, setUniqueUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!songId) return;

    // Fungsi async untuk fetch data
    const fetchStats = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("user_song_tracking")
          .select("user_id")
          .eq("song_id", songId);

        if (error) {
          console.error("Failed to fetch streams:", error);
        } else if (data) {
          setStreams(data.length); // total play
          const unique = new Set(data.map((d) => d.user_id));
          setUniqueUsers(unique.size); // jumlah user berbeda
        }
      } catch (err) {
        console.error("Unexpected fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    // Panggil fetch pertama kali
    fetchStats();

    // Setup Realtime listener
    const channel = supabase
      .channel(`song_tracking_${songId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_song_tracking",
          filter: `song_id=eq.${songId}`,
        },
        () => {
          fetchStats(); // refresh stats realtime
        }
      )
      .subscribe();

    // Cleanup function (sinkron)
    return () => {
      supabase.removeChannel(channel);
    };
  }, [songId, supabase]);

  return { streams, uniqueUsers, loading };
}
