"use client";

import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "@/hooks/useUser";

const useTrackSongPlay = () => {
  const supabase = useSupabaseClient();
  const { user } = useUser();

  const trackPlay = async (songId: number, metadata: Record<string, any> = {}) => {
    if (!user) return;

    try {
      const { error: insertError } = await supabase
        .from("user_song_tracking")
        .insert([
          {
            user_id: user.id,
            song_id: songId,
            played_at: new Date().toISOString(),
            metadata,
          },
        ]);

      if (insertError) console.error("❌ Failed to insert tracking:", insertError);
      else console.log("✅ Play tracked", { songId });
    } catch (err) {
      console.error("❌ Unexpected error:", err);
    }
  };

  return { trackPlay };
};

export default useTrackSongPlay;
