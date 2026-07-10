import { supabase } from "@/libs/supabaseClient";

export default async function getVideos() {
  try {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log("Supabase error:", error.message);
      return [];
    }

    return data || [];
  } catch (err) {
    console.log("Unexpected error:", err);
    return [];
  }
}