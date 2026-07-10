// app/api/artists/route.ts
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  const supabase = createRouteHandlerClient({ cookies: () => cookies() });
  const { searchParams } = new URL(req.url);
  const artistId = searchParams.get("id");

  try {
    let artistData;

    if (artistId) {
      // Ambil artis spesifik
      const { data, error } = await supabase
        .from("artists")
        .select("*")
        .eq("id", artistId)
        .single();

      if (error) throw error;
      artistData = data;
    } else {
      // Ambil semua artis
      const { data, error } = await supabase
        .from("artists")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;
      artistData = data;
    }

    if (!artistData) return NextResponse.json(null, { status: 404 });

    // Tambahkan URL gambar dari MinIO
    if (Array.isArray(artistData)) {
      // untuk list artis
      artistData = await Promise.all(
        artistData.map(async (artist: any) => {
          let imageUrl = null;
          if (artist.picture) {
            imageUrl = await getDownloadUrl("images", artist.picture, 60 * 10);
          }
          return { ...artist, imageUrl };
        })
      );
    } else {
      // untuk artis tunggal
      let imageUrl = null;
      if (artistData.picture) {
        imageUrl = await getDownloadUrl("images", artistData.picture, 60 * 10);
      }

      // ambil video klip artis
      const { data: videosData, error: videosError } = await supabase
        .from("videos")
        .select("*")
        .eq("artist_id", artistId)
        .order("created_at", { ascending: false });

      if (videosError) throw videosError;

      const videos = await Promise.all(
        videosData.map(async (v: any) => {
          let video_url = null;
          if (v.video_uri) {
            video_url = await getDownloadUrl("movies", v.video_uri, 60 * 10);
          }
          return { ...v, video_url };
        })
      );

      artistData = { ...artistData, imageUrl, videos };
    }

    return NextResponse.json(artistData);
  } catch (err: any) {
    console.error("❌ Gagal mengambil data artis:", err.message);
    return NextResponse.json(
      { message: "Gagal mengambil data artis", error: err.message },
      { status: 500 }
    );
  }
}
