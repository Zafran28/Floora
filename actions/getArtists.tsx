import { createClient } from "@/lib/supabase/server";
import { Artists } from "@/types";

const getArtists = async (): Promise<Artists[]> => {
  try {
    const supabase = await createClient();

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.warn("Session error:", sessionError);
    }

    const { data, error } = await supabase
      .from("artists")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching artists:", error);
      return [];
    }

    return (data as Artists[]) ?? [];
  } catch (err) {
    console.error(
      "Unexpected error fetching artists:",
      err instanceof Error ? err.message : err
    );
    return [];
  }
};

export default getArtists;