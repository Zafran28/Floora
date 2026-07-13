"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Artists,
  Song,
} from "@/types";

import {
  useSearchParams,
  useRouter,
} from "next/navigation";

import HeaderListArtistsPage from "@/components/HeaderListArtistsPage";
import ArtistList from "./components/ArtistList";
import SongListItem from "@/components/SongListItem";


const ListArtistsPage: React.FC = () => {

  const searchParams = useSearchParams();

  const id =
    searchParams.get("id");

  const router = useRouter();


  const [artists,setArtists] =
    useState<Artists[]>([]);


  const [songs,setSongs] =
    useState<Song[]>([]);


  const [loading,setLoading] =
    useState(true);


  const [error,setError] =
    useState<string | null>(null);



  const [activeTab,setActiveTab] =
    useState<
      "musik" | "acara"
    >("musik");



  const fetchSongs = async (
    artistId:string
  ) => {

    try {


      const response =
        await fetch(
          `/api/songs?artistId=${artistId}`
        );


      const data =
        await response.json();



      console.log(
        "SONGS ARTIST:",
        data
      );



      if(!response.ok){

        throw new Error(
          data.message ||
          "Gagal mengambil data lagu"
        );

      }



      setSongs(
        Array.isArray(data)
          ? data
          : []
      );



    } catch(err:any){


      console.error(
        "Error mengambil lagu:",
        err
      );


      setSongs([]);

    }

  };





  const fetchArtists =
    useCallback(
      async()=>{

        try{


          setLoading(true);

          setError(null);



          const response =
            await fetch(
              id
                ? `/api/artists?id=${id}`
                : "/api/artists"
            );



          const data =
            await response.json();



          console.log(
            "ARTIST DATA:",
            data
          );



          if(!response.ok){

            throw new Error(
              data.message ||
              "Gagal mengambil data artis"
            );

          }



          const artistList =
            Array.isArray(data)
              ? data
              : [data];



          setArtists(
            artistList
          );



          if(
            artistList[0]?.id
          ){

            await fetchSongs(
              artistList[0].id.toString()
            );

          }



        }catch(err:any){


          console.error(
            "Artist error:",
            err
          );


          setError(
            err.message ||
            "Gagal mengambil data artis"
          );



        }finally{

          setLoading(false);

        }


      },
      [id]
    );





  useEffect(()=>{

    fetchArtists();

  },[fetchArtists]);






  if(loading){

    return(
      <div className="text-white">
        Loading...
      </div>
    );

  }




  if(error){

    return(

      <div className="
        mt-4
        text-red-500
        flex
        justify-center
        gap-4
      ">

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





  if(!artists.length){

    return(

      <div className="
        text-neutral-400
        mt-10
        text-center
      ">
        Tidak ada data artis
      </div>

    );

  }





  const artist =
    artists[0];






  const handlePlaySong =
    (songId:string | number)=>{

      console.log(
        "PLAY SONG:",
        songId
      );

    };






  return (

    <div>


      <HeaderListArtistsPage>


        <div className="
          flex
          flex-col
          md:flex-row
          items-center
          gap-4
          mt-24
        ">


          <ArtistList

            data={artist}

            onClick={(id)=>{

              console.log(
                "artist click",
                id
              );

            }}

          />



          <div>


            <h1 className="
              text-white
              text-3xl
            ">

              
            </h1>



            <p className="
              text-white
              text-xl
              mt-2
            ">
              Album
            </p>



            <p className="
              text-white
              mt-2
            ">
              {artist.author}
            </p>



          </div>


        </div>


      </HeaderListArtistsPage>






      <div className="
        mt-6
        border-b
        border-neutral-700
      ">


        <div className="
          flex
          gap-6
        ">



          <button

            className={`
              pb-2
              font-semibold
              ${
                activeTab==="musik"
                ?
                "text-white border-b-2 border-green-500"
                :
                "text-neutral-400"
              }
            `}


            onClick={()=>
              setActiveTab("musik")
            }

          >
            Musik
          </button>





          <button

            className="
              pb-2
              text-neutral-400
              font-semibold
            "

            onClick={()=>
              router.push(
                `/listartists/klip?id=${id}`
              )
            }

          >
            Klip
          </button>





          <button

            className={`
              pb-2
              font-semibold
              ${
                activeTab==="acara"
                ?
                "text-white border-b-2 border-green-500"
                :
                "text-neutral-400"
              }
            `}

            onClick={()=>
              setActiveTab("acara")
            }

          >
            Acara
          </button>



        </div>


      </div>






      <div className="mt-8">


        {
          activeTab==="musik" &&

          (

            songs.length===0

            ?

            (

              <p className="
                text-neutral-400
              ">
                Tidak ada lagu tersedia.
              </p>

            )

            :

            (

              <ul>

                {
                  songs.map(song=>(


                    <li
                      key={song.id}
                      className="mb-3"
                    >

                      <SongListItem

                        data={song}

                        artists={artist}

                        onClick={
                          handlePlaySong
                        }

                      />

                    </li>


                  ))
                }


              </ul>

            )

          )
        }



        {
          activeTab==="acara" &&

          <p className="text-neutral-400">
            Belum ada acara.
          </p>
        }


      </div>



    </div>

  );

};


export default ListArtistsPage;