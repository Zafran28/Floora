// app/api/videos/route.ts
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  const supabase = createRouteHandlerClient({ cookies: () => cookies() });
  const { searchParams } = new URL(req.url);
  const artistId = searchParams.get("artistId");

  let query = supabase.from("videos").select("*").order("created_at", { ascending: false });
  if (artistId) query = query.eq("artist_id", artistId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const videos = await Promise.all(
    data.map(async (video: any) => {
      let videoUrl = null;
      if (video.video_uri) {
        videoUrl = await getDownloadUrl("songs", video.video_uri, 600);
      }
      return { ...video, videoUrl };
    })
  );

  return NextResponse.json(videos);
}
