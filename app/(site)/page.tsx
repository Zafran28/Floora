
import Header from "@/components/Header";
import PageContent from "./components/PageContent";
import PageContentArtist from "./components/PageContentArtist";

import getSongs from "@/actions/getSongs";
import getArtists from "@/actions/getArtists";

const Home = async () => {
  const songs = await getSongs();
  const artists = await getArtists();

  return (
    <div className="rounded-lg h-full w-full overflow-hidden overflow-y-auto bg-[#121212]">

      {/* Header */}
      <Header>
        <h2 className="my-4 text-xl font-bold text-neutral-400">
          Selamat datang di Floora Music
        </h2>
      </Header>

      <div className="px-6 md:px-8 pb-8">

        {/* Mix Teratas */}
        <h1 className="w-full truncate font-bold text-xl text-white mt-8 mb-5">
          Mix teratasmu
        </h1>

        <div className="w-full mb-8">
          <PageContent songs={songs} artists={artists} />
        </div>

        {/* Artist Favorit */}
        <h1 className="w-full truncate font-bold text-xl text-white mt-8 mb-5">
          Artist favoritmu
        </h1>

        <div className="w-full mb-8">
          <PageContentArtist artists={artists} />
        </div>

        {/* Video Teratas */}
        <h1 className="w-full truncate font-bold text-xl text-white mt-8 mb-5">
          Video Teratas
        </h1>

        <div className="rounded-xl bg-[#181818] p-8 text-center">
          <div className="text-4xl mb-3">🎬</div>
          <h2 className="text-white font-semibold">
            Music Video Collection
          </h2>
          <p className="text-sm text-neutral-400 mt-2">
            Video musik pilihan Floora Music akan segera hadir.
          </p>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/10 p-6">
          <p className="text-center text-sm text-neutral-500">
            © {new Date().getFullYear()} Floora Music Indonesia.
            All Rights Reserved.
          </p>
        </footer>

      </div>
    </div>
  );
};

export default Home;
