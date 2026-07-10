import { useEffect, useState } from "react";
import { Song } from "@/types";

const useLoadSong = (song: Song | null, expiresIn = 300) => {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    if (!song?.song_uri) {
      setUrl(""); // reset kalau nggak ada lagu
      return;
    }

    const fetchUrl = async () => {
      try {
        const res = await fetch(
          `/api/minio/getUrl?bucket=songs&object=${encodeURIComponent(song.song_uri)}&expiresIn=${expiresIn}`
        );
        const data = await res.json();
        setUrl(data.url);
      } catch (error) {
        console.error("❌ Error loading song URL:", error);
      }
    };

    fetchUrl();
  }, [song, expiresIn]);

  return url;
};

export default useLoadSong;
