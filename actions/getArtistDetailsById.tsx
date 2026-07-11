import { createClient } from "@/lib/supabase/server";
import { Artists } from "@/types";

const getArtistDetailsById = async (
  artistsId: string
): Promise<Artists | null> => {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("artists")
      .select("*")
      .eq("id", artistsId)
      .single();

    if (error) {
      console.error("Error fetching artist details:", error);
      return null;
    }

    return data as Artists;
  } catch (err) {
    console.error(
      "Unexpected error fetching artist details:",
      err instanceof Error ? err.message : err
    );
    return null;
  }
};

export default getArtistDetailsById;