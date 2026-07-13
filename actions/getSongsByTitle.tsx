"use server";

import { Song } from "@/types";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import getSongs from "./getSongs";

const getSongsByTitle = async (
  title: string
): Promise<Song[]> => {
  try {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;


    if (!supabaseUrl || !supabaseKey) {
      console.error(
        "Supabase ENV tidak ditemukan"
      );

      return [];
    }


    const cookieStore = await cookies();


    const supabase = createServerClient(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },

          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(
                ({
                  name,
                  value,
                  options,
                }) => {
                  cookieStore.set(
                    name,
                    value,
                    options
                  );
                }
              );
            } catch {
              // Server component tidak bisa set cookie
            }
          },
        },
      }
    );



    // Jika pencarian kosong
    if (
      !title ||
      title.trim() === ""
    ) {

      const allSongs =
        await getSongs();

      return allSongs;

    }



    const {
      data,
      error,
    } = await supabase
      .from("songs")
      .select(`
        id,
        created_at,
        title,
        song_uri,
        image_uri,
        user_id,
        artist_id,
        favorites
      `)
      .ilike(
        "title",
        `%${title.trim()}%`
      )
      .order(
        "created_at",
        {
          ascending: false,
        }
      );



    if (error) {

      console.error(
        "Supabase search error message:",
        error.message
      );

      console.error(
        "Supabase search error code:",
        error.code
      );

      console.error(
        "Supabase search error details:",
        error.details
      );

      console.error(
        "Supabase search error hint:",
        error.hint
      );

      return [];

    }



    const songs = (data || []).map(
      (song: any): Song => ({

        id:
          song.id,


        song_id:
          song.id,


        title:
          song.title,


        song_uri:
          song.song_uri,


        image_uri:
          song.image_uri,


        // sesuai type Song kamu
        video_uri:
          "",


        artist_id:
          song.artist_id,


        user_id:
          song.user_id,


        favorites:
          song.favorites,


        created_at:
          song.created_at,


        // untuk player
        audioUrl:
          song.song_uri,

      })
    );


    return songs;



  } catch (err: any) {

    console.error(
      "Gagal mencari lagu berdasarkan judul:",
      err
    );


    if (err?.cause) {

      console.error(
        "Fetch cause:",
        err.cause
      );

    }


    return [];

  }
};


export default getSongsByTitle;