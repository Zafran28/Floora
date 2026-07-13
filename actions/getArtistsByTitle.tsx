"use server";

import { Artists } from "@/types";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import getArtists from "./getArtists";

const getArtistsByTitle = async (title: string): Promise<Artists[]> => {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },

        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Component tidak bisa set cookie
          }
        },
      },
    }
  );

  try {
    if (!title || title.trim() === "") {
      const allArtists = await getArtists();
      return allArtists;
    }

    const { data, error } = await supabase
      .from("artists")
      .select("*")
      .ilike("author", `%${title}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Kesalahan saat mengambil artis:", error.message);
      return [];
    }

    return (data as Artists[]) || [];
  } catch (err) {
    console.error("Error mencari artis:", err);
    return [];
  }
};

export default getArtistsByTitle;