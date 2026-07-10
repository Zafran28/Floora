import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { Artists } from "@/types";

const getArtists = async (): Promise<Artists[]> => {
  try {
    const supabase = createServerComponentClient({ cookies });

    // 🔥 IMPORTANT: sync session dulu biar tidak error saat refresh
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.warn("Session error:", sessionError);
    }

    // optional debug
    // console.log("SESSION:", session);

    const { data, error } = await supabase
      .from("artists")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(
        "Error fetching artists:",
        JSON.stringify(error, null, 2)
      );
      return [];
    }

    return (data as Artists[]) ?? [];
  } catch (err) {
    console.error(
      "Unexpected error fetching artists:",
      JSON.stringify(err, null, 2)
    );
    return [];
  }
};

export default getArtists;