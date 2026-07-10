import { useEffect, useState } from "react";
import { Song } from "@/types";

const useLoadSongImage = (song: Song) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!song?.image_uri) {
      setUrl(null);
      return;
    }

    let interval: NodeJS.Timeout;

    const fetchUrl = async () => {
      try {
        const res = await fetch(
          `/api/minio/getUrl?bucket=images&object=${encodeURIComponent(song.image_uri)}`
        );
        const data = await res.json();
        if (data?.url) setUrl(data.url);
      } catch (err) {
        console.error("Error load song image:", err);
        setUrl(null);
      }
    };

    fetchUrl();

  
    interval = setInterval(fetchUrl, 420 * 60 * 1000);

    return () => clearInterval(interval);
  }, [song?.image_uri]);

  return url;
};

export default useLoadSongImage;
