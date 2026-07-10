import { create } from "zustand";
import { Song } from "@/types";  // pastikan path benar sesuai tipe Song-mu

interface PlayerStore {
  ids: string[];
  activeId?: string;
  songs: Song[];                  // daftar lagu lengkap
  setId: (id: string) => void;
  setIds: (ids: string[]) => void;
  setSongs: (songs: Song[]) => void;  // setter lagu lengkap
  reset: () => void;

  // Derived properties (kamu bisa implementasikan sebagai function di component juga)
  getActiveSong: () => Song | undefined;
  getActiveSongUrl: () => string;
}

const usePlayer = create<PlayerStore>((set, get) => ({
  ids: [],
  activeId: undefined,
  songs: [],
  setId: (id: string) => set({ activeId: id }),
  setIds: (ids: string[]) => set({ ids }),
  setSongs: (songs: Song[]) => set({ songs }),
  reset: () => set({ ids: [], activeId: undefined, songs: [] }),

  getActiveSong: () => {
    const { activeId, songs } = get();
    return songs.find((song) => song.id === activeId);
  },
  getActiveSongUrl: () => {
    const activeSong = get().songs.find((song) => song.id === get().activeId);
    return activeSong?.url || "";
  },
}));

export default usePlayer;
