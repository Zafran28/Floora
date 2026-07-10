"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

// ================= MODALS =================
import useArtistModal from "@/hooks/useArtistModal";
import useSongModal from "@/hooks/useSongModal";
import useMovieModal from "@/hooks/useMovieModal";
import useLyricModal from "@/hooks/useLyricModal";
import useAlbumModal from "@/hooks/useAlbumModal";

// ================= COMPONENTS =================
import AlbumModal from "@/components/AlbumsModal";

export default function ArtistDashboardPage() {
  const supabase = createClientComponentClient();
  const router = useRouter();

  // ================= MODALS =================
  const artistModal = useArtistModal();
  const songModal = useSongModal();
  const movieModal = useMovieModal();
  const lyricModal = useLyricModal();
  const albumModal = useAlbumModal();

  // ================= STATES =================
  const [loading, setLoading] = useState(true);

  const [userData, setUserData] = useState<any>(null);
  const [labelData, setLabelData] = useState<any>(null);

  const [songs, setSongs] = useState<any[]>([]);

  const [totalArtists, setTotalArtists] = useState(0);
  const [totalSongs, setTotalSongs] = useState(0);

  // ================= ACCESS CHECK =================
  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // ================= NOT LOGIN =================
      if (!user) {
        router.replace("/");
        return;
      }

      // ================= USER =================
      const { data: userDb, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

      if (userError || !userDb) {
        router.replace("/");
        return;
      }

      // ================= LABEL =================
      const { data: labelDb } = await supabase
        .from("labels")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (!labelDb) {
        router.replace("/");
        return;
      }

      // ================= ROLE CHECK =================
      if (userDb.role !== "label") {
        router.replace("/");
        return;
      }

      // ================= SONGS =================
      const { data: songsData, error: songsError } = await supabase
        .from("songs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!songsError && songsData) {
        setSongs(songsData);
        setTotalSongs(songsData.length);
      }

      // ================= ARTISTS =================
      const { data: artistsData, error: artistsError } = await supabase
        .from("artists")
        .select("*")
        .eq("user_id", user.id);

      if (!artistsError && artistsData) {
        setTotalArtists(artistsData.length);
      }

      setUserData(userDb);
      setLabelData(labelDb);

      setLoading(false);
    };

    load();
  }, [router, supabase]);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        Loading label dashboard...
      </div>
    );
  }

  // ================= UI =================
  return (
    <>
      {/* ================= MODALS ================= */}
      <AlbumModal />

      <div className="min-h-screen bg-neutral-950 text-white">

        {/* ================= HEADER ================= */}
        <div className="border-b border-neutral-800 p-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold">
              🎵 Label Management System
            </h1>

            <p className="text-neutral-400 mt-2">
              Welcome, {labelData?.name || "Label"}
            </p>
          </div>

          <button
            onClick={() => router.replace("/")}
            className="
              px-5 py-2
              bg-neutral-800
              hover:bg-neutral-700
              rounded-xl
              transition
            "
          >
            Back Home
          </button>
        </div>

        {/* ================= ACTIONS ================= */}
        <div className="p-6">

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">

            <h2 className="text-2xl font-bold mb-2">
              Release Center
            </h2>

            <p className="text-neutral-400 mb-8">
              Upload artist, album, track, music video, and lyrics metadata
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* ================= CREATE ARTIST ================= */}
              <button
                onClick={artistModal.onOpen}
                className="
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-x-5
                  transition
                  text-left
                "
              >
                <div
                  className="
                    w-16 h-16
                    rounded-2xl
                    bg-neutral-700
                    flex items-center justify-center
                    text-3xl
                  "
                >
                  👤
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Create Artist
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Register a new artist profile for release distribution.
                  </p>
                </div>
              </button>

              {/* ================= UPLOAD ALBUM ================= */}
              <button
                onClick={albumModal.onOpen}
                className="
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-x-5
                  transition
                  text-left
                "
              >
                <div
                  className="
                    w-16 h-16
                    rounded-2xl
                    bg-neutral-700
                    flex items-center justify-center
                    text-3xl
                  "
                >
                  💿
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Upload Album
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Create album metadata, release date, cover art, and distribution.
                  </p>
                </div>
              </button>

              {/* ================= UPLOAD TRACK ================= */}
              <button
                onClick={songModal.onOpen}
                className="
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-x-5
                  transition
                  text-left
                "
              >
                <div
                  className="
                    w-16 h-16
                    rounded-2xl
                    bg-neutral-700
                    flex items-center justify-center
                    text-3xl
                  "
                >
                  🎶
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Upload Track
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Upload single tracks and connect them to albums or artists.
                  </p>
                </div>
              </button>

              {/* ================= MUSIC VIDEO ================= */}
              <button
                onClick={movieModal.onOpen}
                className="
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-x-5
                  transition
                  text-left
                "
              >
                <div
                  className="
                    w-16 h-16
                    rounded-2xl
                    bg-neutral-700
                    flex items-center justify-center
                    text-3xl
                  "
                >
                  🎬
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Upload Music Video
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Manage official music videos and visual releases.
                  </p>
                </div>
              </button>

              {/* ================= LYRICS ================= */}
              <button
                onClick={lyricModal.onOpen}
                className="
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-x-5
                  transition
                  text-left
                "
              >
                <div
                  className="
                    w-16 h-16
                    rounded-2xl
                    bg-neutral-700
                    flex items-center justify-center
                    text-3xl
                  "
                >
                  📄
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Upload Lyrics
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Add synchronized lyrics and publishing metadata.
                  </p>
                </div>
              </button>

            </div>
          </div>
        </div>

        {/* ================= STATS ================= */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <p className="text-neutral-400">
              Total Artists
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {totalArtists}
            </h2>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <p className="text-neutral-400">
              Total Songs
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {totalSongs}
            </h2>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <p className="text-neutral-400">
              Total Tracks
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {songs.length}
            </h2>
          </div>

        </div>

        {/* ================= TRACKS ================= */}
        <div className="p-6 pt-0">

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">

            <div className="flex justify-between items-center mb-8">

              <div>
                <h2 className="text-2xl font-bold">
                  🎵 Your Releases
                </h2>

                <p className="text-neutral-400 mt-1">
                  All tracks uploaded under your label account.
                </p>
              </div>

              <button
                onClick={songModal.onOpen}
                className="
                  px-5 py-3
                  bg-emerald-600
                  hover:bg-emerald-700
                  rounded-xl
                  transition
                  font-medium
                "
              >
                + Upload Track
              </button>
            </div>

            {songs.length === 0 ? (
              <div className="bg-neutral-800 rounded-2xl p-10 text-center text-neutral-400">
                No tracks uploaded yet.
              </div>
            ) : (
              <div className="space-y-4">

                {songs.map((song) => (
                  <div
                    key={song.id}
                    className="
                      flex items-center justify-between
                      bg-neutral-800
                      hover:bg-neutral-700
                      rounded-2xl
                      p-5
                      transition
                    "
                  >
                    <div>
                      <h3 className="font-semibold text-lg">
                        {song.title}
                      </h3>

                      <p className="text-neutral-400 text-sm mt-1">
                        Artist ID: {song.artist_id}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-neutral-400">
                        ❤️ {song.favorites || 0}
                      </p>

                      <p className="text-xs text-neutral-500 mt-1">
                        {new Date(song.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}

              </div>
            )}

          </div>

        </div>

      </div>
    </>
  );
}