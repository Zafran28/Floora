// app/hooks/useSongs.ts
import { useEffect, useState } from "react";
import { Song } from "@/types";

const useSongs = (artistId: string | undefined) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!artistId) return;

    const fetchSongs = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/songs?artistId=${artistId}`);
        if (!res.ok) throw new Error("Gagal mengambil data lagu");

        const data: Song[] = await res.json();
        setSongs(data);
      } catch (err: any) {
        setError(err.message);
        console.error("Fetch songs error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, [artistId]);

  return { songs, loading, error };
};

export default useSongs;
