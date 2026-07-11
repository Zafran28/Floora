import { createClient } from "@/lib/supabase/server";
import { Song } from "@/types";

const getSongs = async (): Promise<Song[]> => {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching songs:", error);
      return [];
    }

    return (data as Song[]) ?? [];
  } catch (err) {
    console.error(
      "Unexpected error fetching songs:",
      err instanceof Error ? err.message : err
    );
    return [];
  }
};

export default getSongs;