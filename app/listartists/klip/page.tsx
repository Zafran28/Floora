"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import VideoPlayer from "@/components/VideoPlayer";

/* ================= TYPES ================= */
interface Video {
  id: number;
  title: string;
  description: string;
  video_url: string | null;
}

interface Artist {
  id: string;
  name: string;
  description: string;
  author: string;
  imageUrl: string | null;
  videos?: Video[];
}

const KlipPage: React.FC = () => {
  const searchParams = useSearchParams();
  const artistId = searchParams?.get("id");

  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ================= FETCH ARTIST ================= */
  const fetchArtist = useCallback(async () => {
    if (!artistId) {
      setError("Artist ID tidak diberikan");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/artists?id=${artistId}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Gagal mengambil data artis");
      }

      const data = await res.json();
      setArtist(data);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, [artistId]);

  useEffect(() => {
    fetchArtist();
  }, [fetchArtist]);

  /* ================= LOADING / ERROR ================= */
  if (loading) {
    return <div className="text-white p-6">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500 p-6">Error: {error}</div>;
  }

  if (!artist) {
    return <div className="text-neutral-400 p-6">Artis tidak ditemukan</div>;
  }

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-6">

      {/* HEADER */}
      <div className="flex items-center gap-6 mb-10">
        {artist.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="w-28 h-28 md:w-36 md:h-36 rounded-full object-cover"
          />
        )}

        <div>
          <h1 className="text-4xl font-bold">{artist.name}</h1>
          <p className="text-neutral-400 mt-1">
            {artist.description}
          </p>
          <p className="text-neutral-500 mt-1">
            Author: {artist.author}
          </p>
        </div>
      </div>

      {/* TITLE */}
      <h2 className="text-2xl font-semibold mb-6">
        Klip Artist
      </h2>

      {/* VIDEO LIST */}
      {artist.videos?.length ? (
        <div className="flex flex-col gap-8">
          {artist.videos.map((video) => (
            <div
              key={video.id}
              className="bg-neutral-900 rounded-xl p-4 w-full md:max-w-[420px]"
            >

              {/* VIDEO */}
              <div className="aspect-[9/16] bg-black rounded-lg overflow-hidden">
                {video.video_url ? (
                  <VideoPlayer
                    src={video.video_url}
                    autoPlay={false}
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full bg-neutral-800">
                    <p className="text-red-500 text-sm">
                      Video tidak tersedia
                    </p>
                  </div>
                )}
              </div>

              {/* INFO */}
              <div className="mt-4">
                <h3 className="text-xl font-semibold">
                  {video.title}
                </h3>

                <p className="text-neutral-400 mt-2">
                  {video.description}
                </p>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <p className="text-neutral-400">
          Belum ada klip yang tersedia.
        </p>
      )}

    </div>
  );
};

export default KlipPage;