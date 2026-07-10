"use client";

import useAuthModal from "@/hooks/useAuthModal";
import useOnPlay from "@/hooks/useOnPlay";
import { useUser } from "@/hooks/useUser";
import { Artists, Song } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import MediaFavorites from "@/app/favorites/components/MediaFavorites";

interface PageContentProps {
  songs: Song[];
  artists: Artists[];
}

const PageContent: React.FC<PageContentProps> = ({ songs, artists }) => {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const authModal = useAuthModal();
  const onPlay = useOnPlay(songs);

  useEffect(() => {
    if (!isLoading && !user) {
      authModal.onOpen();
      router.replace("/");
    }
    // Add isLoading and user to the dependency array
  }, [isLoading, user, authModal, router]);

  if (songs.length === 0) {
    return (
      <div className="mt-4 text-neutral-400 flex items-center justify-center">
        No favorite songs available
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-1 1xl:grid-cols-8 mt-4 px-4 gap-4">
        {songs.map((item) => {
          const artist = artists.filter(
            (person) => person.id === item.artist_id
          )[0];
          return (
            <MediaFavorites
              key={item.id}
              data={item}
              artists={artist || {}}
              onClick={(id: string) => onPlay(id)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default PageContent;
