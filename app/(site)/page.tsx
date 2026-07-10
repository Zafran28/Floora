//app/(site)/page.tsx

import Link from "next/link";
import { FaHeart } from "react-icons/fa6";

import Header from "@/components/Header";
import PageContent from "./components/PageContent";
import PageContentArtist from "./components/PageContentArtist";

import getSongs from "@/actions/getSongs";
import getArtists from "@/actions/getArtists";

const Home = async () => {
  const songs = await getSongs();
  const artists = await getArtists();

  return (
    <div className="rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      {/* Header */}
      <Header>
        <h2 className="my-4 text-xl font-bold text-neutral-400">
          Selamat datang di Floora Music 
        </h2>
    
      </Header>

      {/* Mix teratasmu */}
      <h1 className="w-full truncate font-semibold text-neutral-300 mt-8">
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Mix teratasmu
      </h1>
      <div className="w-full flex-1 mb-8">
        <PageContent songs={songs} artists={artists} />
      </div>

      {/* Artis favoritmu */}
      <h1 className="w-full truncate font-semibold text-neutral-300 mt-8">
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Artist favoritmu
      </h1>
      <div className="w-full flex-1 mb-8">
        <PageContentArtist artists={artists} />
      </div>

      {/* Video Teratas */}
      <h1 className="w-full truncate font-semibold text-neutral-300 mt-8">
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Video Teratas
      </h1>

      {/* Footer */}
      <footer className="mt-8 p-4 bg-black rounded-lg shadow-lg">
        <p className="text-center text-white">
          © 2024 Floora Music Indonesia. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
};

export default Home;
