// app/api/songs/route.ts
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  const supabase = createRouteHandlerClient({ cookies: () => cookies() });
  const { searchParams } = new URL(req.url);
  const artistId = searchParams.get("artistId");

  try {
    // Query songs + inner join artists
    let query = supabase
      .from("songs")
      .select(`
        id,
        created_at,
        title,
        song_uri,
        image_uri,
        user_id,
        artist_id,
        favorites,
        artists!inner(id, author, picture)
      `)
      .order("created_at", { ascending: false });

    if (artistId) query = query.eq("artist_id", artistId);

    const { data, error } = await query;

    if (error) throw error;

    // Map data supaya sesuai format frontend
    const result = await Promise.all(
      data.map(async (song: any) => {
        let artist_image_url = null;
        if (song.artists.picture) {
          artist_image_url = await getDownloadUrl(
            "images",
            song.artists.picture,
            60 * 10 // 10 menit
          );
        }

        let song_image_url = null;
        if (song.image_uri) {
          song_image_url = await getDownloadUrl(
            "images",
            song.image_uri,
            60 * 10
          );
        }

        return {
          id: song.id,
          created_at: song.created_at,
          title: song.title,
          song_uri: song.song_uri,
          image_uri: song_image_url,
          user_id: song.user_id,
          artist_id: song.artist_id,
          favorites: song.favorites,
          artist_name: song.artists.author,
          artist_image: artist_image_url,
        };
      })
    );

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("❌ Gagal mengambil data lagu:", err.message);
    return NextResponse.json(
      { message: "Gagal mengambil data lagu", error: err.message },
      { status: 500 }
    );
  }
}
