// hooks/useLyricModal.ts
import { create } from "zustand";

interface LyricModalStore {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const useLyricModal = create<LyricModalStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));

export default useLyricModal;
