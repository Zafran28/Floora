"use client";

import { Artists, Song } from "@/types";
import ArtistItem from "./ArtistItem";

interface PageContentProps {
  songs: Song[];
  artists: Artists[];
}

const PageContent: React.FC<PageContentProps> = ({ artists }) => {
  if (artists.length === 0) {
    return (
      <div className="mt-4 text-neutral-400 flex items-center justify-center">
        Tidak ada data artis yang tersedia
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-8 mt-4 px-4 gap-4">
      {artists?.map((item) => (
        <ArtistItem key={item.id} onClick={() => {}} data={item} />
      ))}
    </div>
  );
};

export default PageContent;
