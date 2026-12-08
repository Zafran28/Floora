"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// ================= MODALS =================
import useArtistModal from "@/hooks/useArtistModal";
import useSongModal from "@/hooks/useSongModal";
import useMovieModal from "@/hooks/useMovieModal";
import useLyricModal from "@/hooks/useLyricModal";
import useAlbumModal from "@/hooks/useAlbumModal";

// ================= COMPONENTS =================
import AlbumModal from "@/components/AlbumsModal";

export default function ArtistDashboardPage() {
 const supabase = createClient();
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
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [takedownReason, setTakedownReason] = useState("");
  const [takedownLoading, setTakedownLoading] = useState(false);
  const [takedownError, setTakedownError] = useState("");
  const [takedownSuccess, setTakedownSuccess] = useState("");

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

  // ================= REQUEST TAKEDOWN =================
  const submitTakedown = async () => {
    if (!selectedSong) return;

    if (!takedownReason.trim()) {
      setTakedownError("Please enter a reason for the takedown request.");
      return;
    }

    setTakedownLoading(true);
    setTakedownError("");
    setTakedownSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const { data, error } = await supabase
        .from("songs")
        .update({
          takedown_status: "pending_review",
          takedown_reason: takedownReason.trim(),
          takedown_requested_at: new Date().toISOString(),
        })
        .eq("id", selectedSong.id)
        .eq("user_id", user.id)
        .or(
          "takedown_status.eq.active,takedown_status.eq.rejected,takedown_status.is.null"
        )
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "This track already has a takedown request or its status cannot be changed."
        );
      }

      setSongs((currentSongs) =>
        currentSongs.map((song) =>
          song.id === selectedSong.id
            ? {
                ...song,
                takedown_status: "pending_review",
                takedown_reason: takedownReason.trim(),
                takedown_requested_at: new Date().toISOString(),
              }
            : song
        )
      );

      setTakedownSuccess(
        `Takedown request for "${selectedSong.title}" has been submitted.`
      );
      setSelectedSong(null);
      setTakedownReason("");
    } catch (error: any) {
      setTakedownError(error.message || "Failed to submit takedown request.");
    } finally {
      setTakedownLoading(false);
    }
  };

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
      {/* ================= TAKEDOWN MODAL ================= */}
      {selectedSong && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-700 bg-neutral-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Request Takedown
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Track: {selectedSong.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!takedownLoading) {
                    setSelectedSong(null);
                    setTakedownReason("");
                    setTakedownError("");
                  }
                }}
                className="text-2xl leading-none text-neutral-400 hover:text-white"
                aria-label="Close takedown dialog"
              >
                ×
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Reason for takedown
            </label>
            <textarea
              value={takedownReason}
              onChange={(event) => setTakedownReason(event.target.value)}
              rows={5}
              placeholder="Explain why you want this track to be taken down..."
              className="w-full resize-none rounded-xl border border-neutral-700 bg-neutral-800 p-3 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-amber-500"
              disabled={takedownLoading}
            />

            {takedownError && (
              <p className="mt-3 rounded-lg bg-red-950/50 p-3 text-sm text-red-300">
                {takedownError}
              </p>
            )}

            <p className="mt-3 text-xs text-neutral-500">
              Submitting this request does not immediately remove the track
              from music platforms. The request must be reviewed by an admin.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSong(null);
                  setTakedownReason("");
                  setTakedownError("");
                }}
                disabled={takedownLoading}
                className="rounded-xl bg-neutral-700 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-600 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitTakedown}
                disabled={takedownLoading || !takedownReason.trim()}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {takedownLoading ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}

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
              
              {/* ================= UPLOAD ALBUM ================= */}
              <button
                onClick={albumModal.onOpen}
                className="
                  w-full
                  bg-neutral-800
                  hover:bg-neutral-700
                  border border-neutral-700
                  rounded-2xl
                  p-5
                  flex items-center gap-5
                  transition-all duration-200
                  text-left
                "
              >
                {/* ALBUM COVER */}
                <div
                  className="
                    w-16 h-16
                    min-w-16
                    shrink-0
                    rounded-xl
                    bg-neutral-700
                    overflow-hidden
                    flex items-center justify-center
                  "
                >
                  <span className="text-3xl">💿</span>
                </div>

                {/* CONTENT */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-white">
                    Upload Album
                  </h3>

                  <p className="text-sm text-neutral-400 mt-1">
                    Create album metadata, release date, cover art, and distribution.
                  </p>

                  <p className="text-xs text-neutral-500 mt-2">
                    JPG / PNG · 3000 × 3000 px
                  </p>
                </div>

                <span className="text-neutral-500 text-xl shrink-0">
                  →
                </span>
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

            {takedownSuccess && (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-800 bg-emerald-950/40 p-4 text-sm text-emerald-300">
                <span>{takedownSuccess}</span>
                <button
                  type="button"
                  onClick={() => setTakedownSuccess("")}
                  className="text-emerald-200 hover:text-white"
                  aria-label="Dismiss notification"
                >
                  ×
                </button>
              </div>
            )}

            {songs.length === 0 ? (
              <div className="bg-neutral-800 rounded-2xl p-10 text-center text-neutral-400">
                No tracks uploaded yet.
              </div>
            ) : (
              <div className="space-y-4">

                {songs.map((song) => {
                  const status = song.takedown_status || "active";
                  const canRequestTakedown =
                    status === "active" || status === "rejected";

                  const statusLabel =
                    status === "pending_review"
                      ? "Pending Review"
                      : status === "approved"
                        ? "Approved"
                        : status === "taken_down"
                          ? "Taken Down"
                          : status === "rejected"
                            ? "Request Rejected"
                            : "Active";

                  const statusClass =
                    status === "pending_review"
                      ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                      : status === "approved" || status === "taken_down"
                        ? "bg-red-500/10 text-red-300 border-red-500/30"
                        : status === "rejected"
                          ? "bg-neutral-700 text-neutral-300 border-neutral-600"
                          : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30";

                  return (
                    <div
                      key={song.id}
                      className="
                        flex flex-col gap-4
                        rounded-2xl bg-neutral-800 p-5
                        transition hover:bg-neutral-700
                        sm:flex-row sm:items-center sm:justify-between
                      "
                    >
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold">
                          {song.title}
                        </h3>

                        <p className="mt-1 text-sm text-neutral-400">
                          Artist ID: {song.artist_id}
                        </p>

                        <span
                          className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <div className="text-left sm:text-right">
                          <p className="text-sm text-neutral-400">
                            ❤️ {song.favorites || 0}
                          </p>

                          <p className="mt-1 text-xs text-neutral-500">
                            {new Date(song.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        {canRequestTakedown && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSong(song);
                              setTakedownReason("");
                              setTakedownError("");
                            }}
                            className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500 hover:text-white"
                          >
                            Request Takedown
                          </button>
                        )}

                        {status === "pending_review" && (
                          <p className="text-xs text-amber-300">
                            Your request is waiting for admin review.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

              </div>
            )}

          </div>

        </div>

      </div>
    </>
  );
}