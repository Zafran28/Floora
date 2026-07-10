// app/actions/getArtistDetailsById.ts

import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { Artists } from "@/types";

const getArtistDetailsById = async (
  artistsId: string
): Promise<Artists | null> => {
  const supabase = createServerComponentClient({
    cookies: cookies,
  });

  const { data, error } = await supabase
    .from("artists")
    .select("*") // Ambil semua kolom termasuk `name`, `author`, dll
    .eq("id", artistsId)
    .single();

  if (error) {
    console.error("Error fetching artist details:", error);
    return null;
  }

  return data as Artists;
};

export default getArtistDetailsById;
