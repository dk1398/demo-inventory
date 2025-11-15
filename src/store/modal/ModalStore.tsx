import { create } from "zustand";

interface ModalState {
  isOpen: boolean;
  idItem: string | null;
  onOpen: () => void;
  onClose: () => void;
  onOpenChange: (open: boolean) => void;
  onChangeItem: (id: string | null) => void;
  resetModal: () => void; // 👈 función nueva para limpiar todo
}

export const useModalStore = create<ModalState>((set) => ({
  isOpen: false,
  idItem: null,

  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false, idItem: null }),
  onOpenChange: (open: boolean) => set({ isOpen: open }),
  onChangeItem: (id) => set({ idItem: id }),

  // 👇 esta función limpia completamente el modal
  resetModal: () => set({ isOpen: false, idItem: null }),
}));
