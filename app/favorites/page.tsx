import getArtists from "@/actions/getArtists";
import getFavourites from "@/actions/getFavourites";
import { FaHeart } from "react-icons/fa6";
import PageContent from "./components/PageContent";
import HeaderFavorites from "@/components/HeaderFavorites";

export const revalidate = 0;

const Favorites = async () => {
  const songs = await getFavourites();
  const artists = await getArtists();
  return (
    <div className="rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      {/* header */}
      <HeaderFavorites>
        <div className="flex flex-col md:flex-row items-center justify-start gap-4 mt-24">
          <div
            className=""
          >
         
          </div>

          <div className="flex flex-col items-center justify-center lg:items-start lg:justify-start transition">
            <p className="text-white text-3xl lg:text-4xl font-bold">
              Favourite
            </p>
            <div>
              <div className="text-xl font-semibold text-white mb-4">
                {songs.length} {songs.length === 1 ? "Lagu" : "Lagu"}
              </div>
            </div>
          </div>
        </div>
      </HeaderFavorites>

      {/* page contents */}
      <div className="w-full flex-1">
        <PageContent songs={songs} artists={artists} />
      </div>
      <div>
        <footer className="mt-8 p-4 bg-black rounded-lg shadow-lg">
          <p className="text-center text-white">
            © 2024 Music App. All Rights Reserved.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Favorites;
