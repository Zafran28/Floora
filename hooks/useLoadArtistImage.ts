// hooks/useLoadArtistImage.ts
import { useState, useEffect } from "react";
import { Artists } from "@/types";

async function getImagePresignedUrl(objectName: string, expiresIn = 300) {
  try {
    const res = await fetch(
      `/api/minio/getUrl?bucket=images&object=${encodeURIComponent(objectName)}&expiresIn=${expiresIn}`
    );
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    return data.url ?? "";
  } catch (err) {
    console.error("getArtistImagePresignedUrl error:", err);
    return "";
  }
}

const useLoadArtistImage = (artist: Artists | null | undefined, expiresIn = 300) => {
  const [imageUrl, setImageUrl] = useState<string>("");

  useEffect(() => {
    if (!artist?.picture) {
      setImageUrl("");
      return;
    }

    const fetchUrl = async () => {
      const presignedUrl = await getImagePresignedUrl(artist.picture, expiresIn);
      setImageUrl(presignedUrl);
    };

    fetchUrl();
  }, [artist, expiresIn]);

  return imageUrl;
};

export default useLoadArtistImage;
