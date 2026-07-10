import { Song } from "@/types";
import usePlayer from "./usePlayer";
import useAuthModal from "./useAuthModal";
import { useUser } from "./useUser";

const useOnPlay = (songs: Song[]) => {
    const player = usePlayer();
    const authModal = useAuthModal();
    const { user } = useUser();

    const onPlay = (id: string) => {
        if (!user) {
            return authModal.onOpen();
        }

        // Find the song by ID
        const song = songs.find(song => song.id === id);
        if (!song) return;

        // Set the current song and play
        player.setId(id);
        player.setIds(songs.map(song => song.id)); // Ensure this sets the playlist
    };

    return onPlay;
};

export default useOnPlay;
