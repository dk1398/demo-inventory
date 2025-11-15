import { create } from "zustand";

interface SaleNoteModalState {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenChange: (open: boolean) => void;
}

export const useSaleNoteModalStore = create<SaleNoteModalState>((set) => ({

  isOpen: false,

  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
  onOpenChange: (open) => set({ isOpen: open }),

}));
