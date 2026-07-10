// hooks/useLoadSongUrl.ts
import { useEffect, useState } from "react";

const useLoadSongUrl = (song: { song_path?: string } | null) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!song?.song_path) return;

    const fetchUrl = async () => {
      try {
        const res = await fetch(
          `/api/minio/getUrl?bucket=songs&object=${encodeURIComponent(song.song_path)}&expiresIn=300`
        );
        const data = await res.json();
        setUrl(data.url);
      } catch (err) {
        console.error("❌ Failed to load song URL:", err);
      }
    };

    fetchUrl();
  }, [song?.song_path]);

  return url;
};

export default useLoadSongUrl;
