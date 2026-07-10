import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { Song } from "@/types";

const getSongs = async (): Promise<Song[]> => {
  try {
    const supabase = createServerComponentClient({ cookies });

    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching songs:", error); // tampilkan full error
      return [];
    }

    return (data as Song[]) || [];
  } catch (err) {
    console.error("Unexpected error fetching songs:", err);
    return [];
  }
};

export default getSongs;
