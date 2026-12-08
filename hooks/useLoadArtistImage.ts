
"use client";

import { useEffect, useState } from "react";
import type { Artists } from "@/types";

// =========================================================
// CACHE PRESIGNED URL
// =========================================================

interface CachedImageUrl {
  url: string;
  expiresAt: number;
}

const imageUrlCache = new Map<string, CachedImageUrl>();

// Mencegah request yang sama berjalan berulang bersamaan
const pendingRequests = new Map<string, Promise<string>>();

// =========================================================
// GET PRESIGNED IMAGE URL
// =========================================================

async function getImagePresignedUrl(
  objectName: string,
  expiresIn = 300
): Promise<string> {
  const cacheKey = `${objectName}:${expiresIn}`;

  // Periksa cache
  const cached = imageUrlCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.url;
  }

  // Gunakan request yang sedang berjalan jika tersedia
  const pending = pendingRequests.get(cacheKey);

  if (pending) {
    return pending;
  }

  const request = (async (): Promise<string> => {
    const params = new URLSearchParams({
      bucket: "images",
      object: objectName,
      expiresIn: String(expiresIn),
    });

    const res = await fetch(
      `/api/minio/getUrl?${params.toString()}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(
        data?.error || `Failed to get image URL: ${res.status}`
      );
    }

    if (!data || typeof data.url !== "string" || !data.url) {
      throw new Error("Invalid presigned URL response");
    }

    // Simpan URL dengan waktu aman sebelum kedaluwarsa
    const cacheDuration = Math.max(5, expiresIn - 30);

    imageUrlCache.set(cacheKey, {
      url: data.url,
      expiresAt: Date.now() + cacheDuration * 1000,
    });

    // Batasi ukuran cache
    if (imageUrlCache.size > 200) {
      const oldestKey = imageUrlCache.keys().next().value;

      if (oldestKey) {
        imageUrlCache.delete(oldestKey);
      }
    }

    return data.url;
  })();

  pendingRequests.set(cacheKey, request);

  try {
    return await request;
  } finally {
    if (pendingRequests.get(cacheKey) === request) {
      pendingRequests.delete(cacheKey);
    }
  }
}

// =========================================================
// CUSTOM HOOK
// =========================================================

const useLoadArtistImage = (
  artist: Artists | null | undefined,
  expiresIn = 300
): string => {
  const [imageUrl, setImageUrl] = useState<string>("");

  // Gunakan picture sebagai dependency,
  // bukan seluruh objek artist.
  const objectName = artist?.picture?.trim() || "";

  useEffect(() => {
    let cancelled = false;

    if (!objectName) {
      setImageUrl("");
      return;
    }

    setImageUrl("");

    getImagePresignedUrl(objectName, expiresIn)
      .then((url) => {
        if (!cancelled) {
          setImageUrl(url);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setImageUrl("");

          console.error(
            "[USE LOAD ARTIST IMAGE] Error:",
            error instanceof Error ? error.message : error
          );
        }
      });

    // Mencegah update state setelah komponen dilepas
    return () => {
      cancelled = true;
    };
  }, [objectName, expiresIn]);

  return imageUrl;
};

export default useLoadArtistImage;
