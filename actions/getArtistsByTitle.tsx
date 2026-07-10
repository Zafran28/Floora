import { Artists } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import getArtists from "./getArtists";

const getArtistsByTitle = async (title: string): Promise<Artists[]> => {
  const supabase = createServerComponentClient({
    cookies: cookies,
  });

  if (!title) {
    const allArtists = await getArtists();
    return allArtists;
  }

  const { data, error } = await supabase
    .from("artists")
    .select("*")
    .ilike("author", `%${title}%`) // ← Ganti "title" ke "author"
    .order("created_at", { ascending: false });

  if (error) {
    console.log("Kesalahan saat mengambil artis:", error);
  } else {
    console.log("Artis yang ditemukan:", data);
  }

  return (data as any) || [];
};

export default getArtistsByTitle;
