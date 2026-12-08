
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AdminUser = {
  id: string;
  full_name: string | null;
  role: string | null;
};

type Song = {
  id: number | string;
  title: string;
  artist_id: number | string | null;
  user_id: string;
  created_at: string | null;
  favorites?: number | null;
  takedown_status?: string | null;
  takedown_reason?: string | null;
  takedown_requested_at?: string | null;
};

type Artist = {
  id: number | string;
  name?: string;
  user_id?: string;
};

export default function AdminDashboardPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [userEmail, setUserEmail] = useState("");

  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);

  const [processingId, setProcessingId] = useState<number | string | null>(
    null
  );
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [error, setError] = useState("");

  // ================= LOAD ADMIN =================
  useEffect(() => {
    let active = true;

    const loadAdmin = async () => {
      try {
        setLoading(true);
        setError("");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          router.replace("/");
          return;
        }

        const { data: userDb, error: userError } = await supabase
          .from("users")
          .select("id, full_name, role")
          .eq("id", user.id)
          .maybeSingle();

        if (userError) throw userError;

        if (!userDb || userDb.role !== "admin") {
          router.replace("/");
          return;
        }

        const { data: songsData, error: songsError } = await supabase
          .from("songs")
          .select("*")
          .order("created_at", { ascending: false });

        if (songsError) throw songsError;

        const { data: artistsData, error: artistsError } = await supabase
          .from("artists")
          .select("*");

        if (artistsError) throw artistsError;

        if (!active) return;

        setAdmin(userDb);
        setUserEmail(user.email || "");
        setSongs((songsData || []) as Song[]);
        setArtists((artistsData || []) as Artist[]);
      } catch (err: any) {
        if (active) {
          setError(err.message || "Gagal memuat Admin Dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAdmin();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  // ================= TAKEDOWN COUNTS =================
  const pendingTakedowns = songs.filter(
    (song) => song.takedown_status === "pending_review"
  );

  // Catatan: karena lagu dihapus permanen, riwayat review
  // tidak bisa dihitung lagi dari tabel songs.
  const completedTakedowns = songs.filter(
    (song) =>
      song.takedown_status === "approved" ||
      song.takedown_status === "taken_down" ||
      song.takedown_status === "rejected"
  );

  // ================= REVIEW TAKEDOWN =================
  const reviewTakedown = async (
    song: Song,
    decision: "approved" | "rejected"
  ) => {
    const action =
      decision === "approved" ? "menyetujui" : "menolak";

    const confirmed = window.confirm(
      `Kamu akan ${action} permintaan takedown "${song.title}".\n\n` +
        "PERHATIAN: Sesuai aturan Floora, baik Approve maupun Reject " +
        "akan menghapus lagu ini secara permanen dari database.\n\n" +
        "Apakah kamu yakin?"
    );

    if (!confirmed) return;

    setProcessingId(song.id);
    setActionMessage("");
    setActionError("");

    try {
      // Pastikan admin masih login
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Session admin tidak ditemukan.");
      }

      // Validasi role admin
      const { data: adminDb, error: adminError } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (adminError) throw adminError;

      if (adminDb?.role !== "admin") {
        throw new Error(
          "Akses ditolak. Hanya admin yang boleh menghapus lagu."
        );
      }

      // Hapus lagu hanya jika status masih pending_review
      const { data, error: deleteError } = await supabase
        .from("songs")
        .delete()
        .eq("id", song.id)
        .eq("takedown_status", "pending_review")
        .select("id")
        .maybeSingle();

      if (deleteError) throw deleteError;

      if (!data) {
        throw new Error(
          "Permintaan tidak ditemukan, sudah diproses, atau admin tidak memiliki izin DELETE."
        );
      }

      // Hilangkan lagu dari tampilan dashboard
      setSongs((current) =>
        current.filter((item) => item.id !== song.id)
      );

      if (decision === "approved") {
        setActionMessage(
          `Permintaan takedown "${song.title}" disetujui. Lagu berhasil dihapus permanen dari tabel songs.`
        );
      } else {
        setActionMessage(
          `Permintaan takedown "${song.title}" ditolak. Sesuai aturan Floora, lagu tetap dihapus permanen dari tabel songs.`
        );
      }
    } catch (err: any) {
      setActionError(
        err.message || "Gagal memproses penghapusan lagu."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-white">
        Loading Admin Dashboard...
      </div>
    );
  }

  // ================= ERROR =================
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h1 className="text-xl font-bold text-red-400">
            Gagal Membuka Admin Dashboard
          </h1>

          <p className="mt-3 break-words text-sm text-neutral-300">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-orange-600 px-5 py-2 font-semibold"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  // ================= MAIN UI =================
  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-5 border-b border-neutral-800 p-6">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">
            🎵 Floora Admin Dashboard
          </h1>

          <p className="mt-2 text-neutral-400">
            Welcome, {admin.full_name || userEmail}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
            ADMIN
          </span>

          <button
            onClick={() => router.replace("/")}
            className="rounded-xl bg-neutral-800 px-5 py-2 hover:bg-neutral-700"
          >
            Back Home
          </button>
        </div>
      </header>

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-5 p-6 md:grid-cols-4">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <p className="text-neutral-400">Total Artists</p>
          <h2 className="mt-3 text-4xl font-bold">
            {artists.length}
          </h2>
        </div>

        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <p className="text-neutral-400">Total Songs</p>
          <h2 className="mt-3 text-4xl font-bold">
            {songs.length}
          </h2>
        </div>

        <div className="rounded-3xl border border-amber-500/20 bg-neutral-900 p-6">
          <p className="text-neutral-400">Pending Takedowns</p>
          <h2 className="mt-3 text-4xl font-bold text-amber-400">
            {pendingTakedowns.length}
          </h2>
        </div>

        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <p className="text-neutral-400">Reviewed Requests</p>
          <h2 className="mt-3 text-4xl font-bold">
            {completedTakedowns.length}
          </h2>
        </div>
      </section>

      {/* ADMIN INFORMATION */}
      <section className="px-6">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-xl font-bold">Admin Information</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm text-neutral-500">Email</p>
              <p className="mt-2 break-words text-sm">
                {userEmail}
              </p>
            </div>

            <div>
              <p className="text-sm text-neutral-500">User ID</p>
              <p className="mt-2 break-all text-sm">
                {admin.id}
              </p>
            </div>

            <div>
              <p className="text-sm text-neutral-500">Role</p>
              <p className="mt-2 font-semibold text-green-400">
                {admin.role}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TAKEDOWN MANAGEMENT */}
      <section className="p-6">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">
                ⚠️ Takedown Management
              </h2>

              <p className="mt-2 text-neutral-400">
                Review takedown requests submitted by labels.
              </p>
            </div>

            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300">
              {pendingTakedowns.length} Pending
            </span>
          </div>

          {actionMessage && (
            <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
              {actionMessage}
            </div>
          )}

          {actionError && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {actionError}
            </div>
          )}

          {pendingTakedowns.length === 0 ? (
            <div className="rounded-2xl bg-neutral-800 p-10 text-center">
              <p className="text-3xl">✓</p>

              <h3 className="mt-3 font-semibold">
                No Pending Takedown Requests
              </h3>

              <p className="mt-2 text-sm text-neutral-400">
                There are currently no requests waiting for review.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {pendingTakedowns.map((song) => (
                <div
                  key={song.id}
                  className="rounded-2xl border border-neutral-700 bg-neutral-800 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                        PENDING REVIEW
                      </span>

                      <h3 className="mt-4 text-xl font-bold">
                        {song.title}
                      </h3>

                      <p className="mt-2 text-sm text-neutral-400">
                        Artist ID: {song.artist_id ?? "-"}
                      </p>

                      <p className="mt-1 break-all text-xs text-neutral-500">
                        Label User ID: {song.user_id}
                      </p>
                    </div>

                    <div className="text-sm text-neutral-400">
                      Requested:{" "}
                      {song.takedown_requested_at
                        ? new Date(
                            song.takedown_requested_at
                          ).toLocaleString()
                        : "-"}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-neutral-700 bg-neutral-900 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Takedown Reason
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-200">
                      {song.takedown_reason || "No reason provided."}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      disabled={processingId === song.id}
                      onClick={() =>
                        reviewTakedown(song, "rejected")
                      }
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                    >
                      {processingId === song.id
                        ? "Processing..."
                        : "✕ Reject Takedown"}
                    </button>

                    <button
                      type="button"
                      disabled={processingId === song.id}
                      onClick={() =>
                        reviewTakedown(song, "approved")
                      }
                      className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {processingId === song.id
                        ? "Processing..."
                        : "✓ Approve Takedown"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ALL RELEASES */}
      <section className="px-6 pb-6">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-2xl font-bold">🎵 All Releases</h2>

          <p className="mt-2 text-neutral-400">
            All tracks uploaded under every label account.
          </p>

          {songs.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-neutral-800 p-10 text-center text-neutral-400">
              No tracks found.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {songs.map((song) => (
                <div
                  key={song.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl bg-neutral-800 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold">
                      {song.title}
                    </h3>

                    <p className="mt-1 text-sm text-neutral-400">
                      Artist ID: {song.artist_id ?? "-"}
                    </p>

                    <p className="mt-1 break-all text-xs text-neutral-500">
                      Uploaded by: {song.user_id}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-neutral-600 bg-neutral-700 px-3 py-1 text-xs text-neutral-300">
                      {(song.takedown_status || "active").replaceAll(
                        "_",
                        " "
                      )}
                    </span>

                    <span className="text-xs text-neutral-500">
                      {song.created_at
                        ? new Date(
                            song.created_at
                          ).toLocaleDateString()
                        : "-"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ALL ARTISTS */}
      <section className="px-6 pb-8">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-2xl font-bold">👤 All Artists</h2>

          <p className="mt-2 text-neutral-400">
            All artists registered on Floora.
          </p>

          {artists.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-neutral-800 p-8 text-center text-neutral-400">
              No artists found.
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {artists.map((artist) => (
                <div
                  key={artist.id}
                  className="rounded-2xl bg-neutral-800 p-5"
                >
                  <h3 className="font-semibold">
                    {artist.name || `Artist #${artist.id}`}
                  </h3>

                  <p className="mt-2 text-sm text-neutral-400">
                    Artist ID: {artist.id}
                  </p>

                  {artist.user_id && (
                    <p className="mt-1 break-all text-xs text-neutral-500">
                      User ID: {artist.user_id}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
