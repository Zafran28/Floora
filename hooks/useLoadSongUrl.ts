"use client";

import { useEffect, useState } from "react";

interface Song {
  song_path?: string | null;
}

const useLoadSongUrl = (song: Song | null) => {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const songPath = song?.song_path;

    if (!songPath) {
      setUrl(null);
      setLoading(false);
      return;
    }

    const fetchUrl = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/minio/getUrl?bucket=songs&object=${encodeURIComponent(
            songPath
          )}&expiresIn=300`
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil URL lagu dari MinIO");
        }

        const data = await response.json();

        if (data?.url) {
          setUrl(data.url);
        } else {
          setUrl(null);
        }

      } catch (error) {
        console.error(
          "❌ Failed to load song URL:",
          error
        );

        setUrl(null);

      } finally {
        setLoading(false);
      }
    };

    fetchUrl();

  }, [song?.song_path]);


  return {
    url,
    loading,
  };
};

export default useLoadSongUrl;