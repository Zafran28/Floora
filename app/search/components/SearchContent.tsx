"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Song, Artists } from "@/types";
import useAuthModal from "@/hooks/useAuthModal";
import useOnPlay from "@/hooks/useOnPlay";
import { useUser } from "@/hooks/useUser";

import MediaSearch from "./MediaSearch";
import ArtistCard from "./ArtistCard";

interface SearchContentProps {
  songs: Song[];
  artists: Artists[];
}

const SearchContent: React.FC<SearchContentProps> = ({ songs, artists }) => {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const authModal = useAuthModal();
  const onPlay = useOnPlay(songs);
  const searchParams = useSearchParams();

  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [filteredArtists, setFilteredArtists] = useState<Artists[]>([]);

  // Map artist untuk lookup cepat
  const artistMap = useMemo(() => {
    const map = new Map<string, Artists>();
    artists.forEach((artist) => {
      if (artist?.id) map.set(String(artist.id), artist);
    });
    return map;
  }, [artists]);

  // Jika user belum login, buka modal
  useEffect(() => {
    if (!isLoading && !user) {
      authModal.onOpen();
      router.replace("/");
    }
  }, [isLoading, user, authModal, router]);

  // Filter lagu dan artis berdasarkan search query
  useEffect(() => {
    const titleQuery = searchParams?.get("title") || "";
    const authorQuery = searchParams?.get("author") || "";
    const lowerTitle = titleQuery.toLowerCase();
    const lowerAuthor = authorQuery.toLowerCase();

    // Filter lagu
    const matchedSongs = songs.filter(
      (song) =>
        (song.title || "").toLowerCase().includes(lowerTitle) ||
        (song.author || "").toLowerCase().includes(lowerAuthor)
    );

    // Filter artis
    const matchedArtists = artists.filter(
      (artist) =>
        (artist.name?.toLowerCase().includes(lowerTitle) ?? false) ||
        (artist.author?.toLowerCase().includes(lowerTitle) ?? false)
    );

    if (titleQuery.trim() || authorQuery.trim()) {
      setFilteredSongs(matchedSongs);
      setFilteredArtists(matchedArtists);
    } else {
      setFilteredSongs(songs);
      setFilteredArtists(artists);
    }
  }, [searchParams, songs, artists]);

  // Jika tidak ada hasil
  if (filteredSongs.length === 0 && filteredArtists.length === 0) {
    return (
      <div className="flex w-full items-center justify-center text-neutral-400 mt-8">
        Tidak Ada Lagu atau Artis Ditemukan
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 mt-4 px-4">
      {/* Grid Artis */}
      {filteredArtists.length > 0 && (
        <>
          <h2 className="text-white text-xl font-semibold">Artis</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-8 gap-4">
            {filteredArtists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        </>
      )}

      {/* Grid Lagu */}
      {filteredSongs.length > 0 && (
        <>
          <h2 className="text-white text-xl font-semibold mt-6">Lagu</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8 gap-4">
            {filteredSongs.map((song) => {
              // 1. Cari artist berdasarkan artist_id
              let artist = artistMap.get(String(song.artist_id)) || null;

              // 2. Kalau artist null, cari berdasarkan author (pakai includes)
              if (!artist && song.author) {
                artist =
                  artists.find((a) =>
                    (a.author || "")
                      .toLowerCase()
                      .includes((song.author || "").toLowerCase())
                  ) || null;
              }

              // 3. Kalau artist masih null, fallback cari artist name mirip title
              if (!artist && song.title) {
                artist =
                  artists.find((a) =>
                    (a.name || "")
                      .toLowerCase()
                      .includes((song.title || "").toLowerCase())
                  ) || null;
              }

              return (
                <MediaSearch
                  key={song.id}
                  data={song}
                  artists={artist}
                  onClick={(id: string) => onPlay(id)}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchContent;
