import { create } from 'zustand'

interface useAuthModalStore {
	isOpen: boolean
	onOpen: () => void
	onClose: () => void
}

const useAuthModal = create<useAuthModalStore>((set) => ({
	isOpen: false,
	onOpen: () => set({ isOpen: true }),
	onClose: () => set({ isOpen: false })
})) 

export default useAuthModal;

