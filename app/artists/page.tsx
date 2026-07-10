import Link from "next/link";
import { FaHeart } from "react-icons/fa6";

import getArtists from "@/actions/getArtists";
import Header from "@/components/Header";
import getSongs from "@/actions/getSongs";
import PageContent from "./components/PageContent";
import PageContentArtist from "../(site)/components/PageContentArtist";

const Home = async () => {
  const songs = await getSongs();
  const artists = await getArtists();

  return (
    <div className="rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      {/* Header */}
      <Header>
        <h2 className="my-4 text-xl font-bold text-neutral-400">
          {/* Title or other content can be added here */}
        </h2>
        <Link
          href="/favorites"
          className="w-full flex items-center justify-start"
        >
        </Link>
      </Header>

      <h1 className="w-full truncate font-semibold text-neutral-300 mt-8  word-spacing: 10px;">
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Artis favoritmu
      </h1>
      <PageContentArtist artists={artists} />
      {/* You can include more content related to favorite artists here */}
      <footer className="mt-8 p-4 bg-black rounded-lg shadow-lg">
        <p className="text-center text-white">
          © 2024 Music App. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
};

export default Home;
