
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminTakedownsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [decision, setDecision] = useState<"approved" | "rejected">("approved");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/");
        return;
      }

      const { data: userDb, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

      if (userError || userDb?.role !== "admin") {
        router.replace("/");
        return;
      }

      const { data, error: queryError } = await supabase
        .from("songs")
        .select("*")
        .eq("takedown_status", "pending_review")
        .order("takedown_requested_at", { ascending: false });

      if (queryError) throw queryError;

      setRequests(data || []);
    } catch (err: any) {
      setError(err.message || "Gagal mengambil permintaan takedown.");
    } finally {
      setLoading(false);
    }
  }, [router, supabase]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleReview = async () => {
    if (!selected) return;

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const { error: rpcError } = await supabase.rpc(
        "review_song_takedown",
        {
          p_song_id: selected.id,
          p_decision: decision,
          p_note: note.trim() || null,
        }
      );

      if (rpcError) throw rpcError;

      setMessage(
        decision === "approved"
          ? "Permintaan takedown berhasil disetujui."
          : "Permintaan takedown berhasil ditolak."
      );

      setSelected(null);
      setNote("");

      await loadRequests();
    } catch (err: any) {
      setError(err.message || "Gagal memproses permintaan.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        Memuat permintaan takedown...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              🎵 Pengajuan Takedown
            </h1>
            <p className="text-neutral-400 mt-2">
              Kelola permintaan penarikan lagu dari Label.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-xl bg-neutral-800 px-4 py-2 hover:bg-neutral-700"
          >
            Kembali ke Dashboard
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-emerald-700 bg-emerald-950/40 p-4 text-emerald-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-700 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">
              Permintaan Menunggu Review
            </h2>

            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm text-amber-300">
              {requests.length} Permintaan
            </span>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-xl bg-neutral-800 p-10 text-center text-neutral-400">
              Belum ada pengajuan takedown.
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((song) => (
                <div
                  key={song.id}
                  className="rounded-xl border border-neutral-700 bg-neutral-800 p-5"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-5">
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold">
                        {song.title}
                      </h3>

                      <p className="text-sm text-neutral-400 mt-2">
                        Artist ID: {song.artist_id}
                      </p>

                      <p className="text-sm text-neutral-400 mt-1 break-all">
                        User ID: {song.user_id}
                      </p>

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-neutral-300">
                          Alasan Penarikan:
                        </p>
                        <p className="mt-2 text-sm text-neutral-300 whitespace-pre-wrap">
                          {song.takedown_reason}
                        </p>
                      </div>

                      <p className="mt-4 text-xs text-neutral-500">
                        Diajukan:{" "}
                        {song.takedown_requested_at
                          ? new Date(song.takedown_requested_at).toLocaleString("id-ID")
                          : "-"}
                      </p>
                    </div>

                    <div className="flex items-start">
                      <button
                        onClick={() => {
                          setSelected(song);
                          setDecision("approved");
                          setNote("");
                          setError("");
                        }}
                        className="rounded-xl bg-amber-600 px-5 py-3 font-semibold hover:bg-amber-700"
                      >
                        Review Permintaan
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-700 bg-neutral-900 p-6">
            <h2 className="text-xl font-bold">
              Review Takedown
            </h2>

            <p className="mt-2 text-neutral-400">
              Lagu: {selected.title}
            </p>

            <label className="block mt-5 mb-2 text-sm">
              Keputusan Admin
            </label>

            <select
              value={decision}
              onChange={(e) =>
                setDecision(e.target.value as "approved" | "rejected")
              }
              className="w-full rounded-xl border border-neutral-700 bg-neutral-800 p-3"
            >
              <option value="approved">Setujui Permintaan</option>
              <option value="rejected">Tolak Permintaan</option>
            </select>

            <label className="block mt-5 mb-2 text-sm">
              Catatan Admin
            </label>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="Masukkan catatan keputusan (opsional)..."
              className="w-full rounded-xl border border-neutral-700 bg-neutral-800 p-3"
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelected(null)}
                disabled={processing}
                className="rounded-xl bg-neutral-700 px-4 py-2"
              >
                Batal
              </button>

              <button
                onClick={handleReview}
                disabled={processing}
                className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold hover:bg-emerald-700 disabled:opacity-50"
              >
                {processing ? "Memproses..." : "Simpan Keputusan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
