// file: /actions/getSongsByTitle.ts

import { Song } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import getSongs from "./getSongs";

const getSongsByTitle = async (title: string): Promise<Song[]> => {
  const supabase = createServerComponentClient({
    cookies: cookies,
  });

  try {
    if (!title || title.trim() === "") {
      const allSongs = await getSongs();
      return allSongs;
    }

    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .ilike("title", `%${title}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mencari lagu berdasarkan judul:", error.message);
      return [];
    }

    return (data as Song[]) || [];
  } catch (err) {
    console.error("Terjadi kesalahan saat memproses pencarian lagu:", err);
    return [];
  }
};

export default getSongsByTitle;
