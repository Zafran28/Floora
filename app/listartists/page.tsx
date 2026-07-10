"use client";

import { useCallback, useEffect, useState } from "react";
import { Artists, Song } from "@/types";
import { useSearchParams, useRouter } from "next/navigation";

import HeaderListArtistsPage from "@/components/HeaderListArtistsPage";
import ArtistList from "./components/ArtistList";
import SongListItem from "@/components/SongListItem";

const ListArtistsPage: React.FC = () => {
  const searchParams = useSearchParams();
  const id = searchParams?.get("id") ?? null;
  const router = useRouter();

  const [artists, setArtists] = useState<Artists[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);

  const [activeTab, setActiveTab] = useState<"musik" | "acara">("musik");


  const fetchSongs = async (artistId: string | undefined) => {
    if (!artistId) return;

    try {
      const response = await fetch(
        `/api/songs?artistId=${artistId}`
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data lagu");
      }

      const data = await response.json();
      setSongs(data);

    } catch (error: any) {
      console.error("Terjadi kesalahan:", error);
      setError(error.message);
    }
  };


  const fetchArtists = useCallback(async () => {
    try {
      const response = await fetch("/api/artists");

      if (!response.ok) {
        throw new Error("Gagal mengambil data artis");
      }

      const data = await response.json();


      if (id) {
        const filteredArtists = data.filter(
          (artist: Artists) =>
            artist.id.toString() === id
        );

        setArtists(filteredArtists);

        if (filteredArtists[0]?.id) {
          await fetchSongs(
            filteredArtists[0].id.toString()
          );
        }

      } else {
        setArtists(data);
      }


    } catch (error: any) {
      console.error("Terjadi kesalahan:", error);
      setError(error.message);

    } finally {
      setLoading(false);
    }

  }, [id]);


  useEffect(() => {
    fetchArtists();
  }, [fetchArtists]);


  if (loading) {
    return (
      <div className="text-white">
        Loading...
      </div>
    );
  }


  if (error) {
    return (
      <div className="mt-4 text-red-500 flex items-center justify-center gap-4">
        {error}
        <button
          className="text-white underline"
          onClick={fetchArtists}
        >
          Coba Lagi
        </button>
      </div>
    );
  }


  if (artists.length === 0) {
    return (
      <div className="mt-4 text-neutral-400 flex items-center justify-center">
        Tidak ada data artis tersedia
      </div>
    );
  }


  const handlePlaySong = (songId: string) => {
    const songToPlay = songs.find(
      (song) => song.id === songId
    );

    if (songToPlay) {
      setCurrentSong(songToPlay);
    }
  };


  return (
    <div>

      <HeaderListArtistsPage>

        <div className="flex flex-col md:flex-row items-center justify-start gap-4 mt-24">

          {artists.map((artist) => (
            <ArtistList
              key={artist.id}
              data={artist}
              onClick={(id) =>
                console.log(
                  "Artist clicked:",
                  id
                )
              }
            />
          ))}


          <div className="flex flex-col items-center justify-center lg:items-start">

            {artists.map((artist) => (
              <div
                key={artist.id}
                className="text-xl font-semibold text-white mb-4"
              >

                <h1 className="text-white text-3xl lg:text-4xl font-Sans-serif pt-2">
                  {artist.description}
                </h1>

                <p className="text-white text-3xl lg:text-4xl font-Sans-bold pt-2">
                  Album
                </p>

                <p className="text-white pt-2">
                  {artist.author}
                </p>

              </div>
            ))}

          </div>

        </div>

      </HeaderListArtistsPage>



      <div className="mt-6 border-b border-neutral-700">

        <div className="flex justify-center md:justify-start gap-6">


          <button
            className={`pb-2 font-semibold ${
              activeTab === "musik"
                ? "text-white border-b-2 border-green-500"
                : "text-neutral-400 hover:text-white"
            }`}
            onClick={() =>
              setActiveTab("musik")
            }
          >
            Musik
          </button>



          <button
            className="pb-2 font-semibold text-neutral-400 hover:text-white"
            onClick={() =>
              router.push(
                `/listartists/klip?id=${id}`
              )
            }
          >
            Klip
          </button>



          <button
            className={`pb-2 font-semibold ${
              activeTab === "acara"
                ? "text-white border-b-2 border-green-500"
                : "text-neutral-400 hover:text-white"
            }`}
            onClick={() =>
              setActiveTab("acara")
            }
          >
            Acara
          </button>


        </div>

      </div>




      <div className="mt-8 p-4 bg-black-800 rounded-lg shadow-lg">


        {activeTab === "musik" && (

          <>
            {songs.length === 0 ? (

              <p className="text-neutral-400">
                Tidak ada lagu tersedia untuk artis ini.
              </p>

            ) : (

              <ul className="list-disc pl-5">

                {songs.map((song) => (

                  <li
                    key={song.id}
                    className="text-white mb-2"
                  >

                    <SongListItem

                      data={song}

                      artists={
                        artists.find(
                          (a) =>
                            a.id === song.artist_id
                        ) || artists[0]
                      }

                      onClick={
                        handlePlaySong
                      }

                    />

                  </li>

                ))}

              </ul>

            )}

          </>

        )}



        {activeTab === "acara" && (

          <p className="text-neutral-400">
            Belum ada acara untuk artis ini.
          </p>

        )}


      </div>



      <footer className="mt-8 p-4 bg-black rounded-lg shadow-lg">

        <p className="text-center text-white">
          © 2023 Music App Indonesia. All Rights Reserved.
        </p>

      </footer>


    </div>
  );
};


export default ListArtistsPage;