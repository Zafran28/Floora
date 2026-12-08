
import { createClient } from "@/lib/supabase/server";
import type { Song } from "@/types";

const getSongs = async (): Promise<Song[]> => {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false });

    // Handle Supabase error
    if (error) {
      console.error("[GET SONGS] Supabase Error:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      return [];
    }

    // Return songs data
    return (data ?? []) as Song[];

  } catch (err: unknown) {
    // Handle unexpected error
    if (err instanceof Error) {
      console.error("[GET SONGS] Unexpected Error:", {
        name: err.name,
        message: err.message,
        stack: err.stack,
      });
    } else {
      console.error("[GET SONGS] Unknown Error:", err);
    }

    return [];
  }
};

export default getSongs;
