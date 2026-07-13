// app/api/artists/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  try {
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
              cookiesToSet.forEach(
                ({ name, value, options }) => {
                  cookieStore.set(
                    name,
                    value,
                    options
                  );
                }
              );
            } catch {}
          },
        },
      }
    );


    const { searchParams } = new URL(req.url);
    const artistId = searchParams.get("id");

    let artistData;


    if (artistId) {

      const { data, error } = await supabase
        .from("artists")
        .select("*")
        .eq("id", artistId)
        .single();


      if (error) throw error;

      artistData = data;


    } else {

      const { data, error } = await supabase
        .from("artists")
        .select("*")
        .order("created_at", {
          ascending: true,
        });


      if (error) throw error;

      artistData = data;
    }


    if (!artistData) {
      return NextResponse.json(
        null,
        {
          status: 404,
        }
      );
    }


    // LIST ARTISTS
    if (Array.isArray(artistData)) {

      artistData = await Promise.all(
        artistData.map(async (artist: any) => {

          let imageUrl = null;

          if (artist.picture) {
            imageUrl = await getDownloadUrl(
              "images",
              artist.picture,
              600
            );
          }


          return {
            ...artist,
            imageUrl,
          };
        })
      );


    } else {

      // SINGLE ARTIST

      let imageUrl = null;


      if (artistData.picture) {

        imageUrl = await getDownloadUrl(
          "images",
          artistData.picture,
          600
        );

      }


      const { data: videosData, error: videosError } =
        await supabase
          .from("videos")
          .select("*")
          .eq("artist_id", artistId)
          .order("created_at", {
            ascending: false,
          });


      if (videosError) {
        throw videosError;
      }


      const videos = await Promise.all(
        (videosData || []).map(
          async (v: any) => {

            let video_url = null;


            if (v.video_uri) {

              video_url = await getDownloadUrl(
                "movies",
                v.video_uri,
                600
              );

            }


            return {
              ...v,
              video_url,
            };
          }
        )
      );


      artistData = {
        ...artistData,
        imageUrl,
        videos,
      };
    }


    return NextResponse.json(artistData);


  } catch (err: any) {

    console.error(
      "❌ Gagal mengambil data artis:",
      err
    );


    return NextResponse.json(
      {
        message: "Gagal mengambil data artis",
        error: err.message,
      },
      {
        status: 500,
      }
    );
  }
}