import { create } from 'zustand';
import type { SizeFilter } from './types';

type StoreState = {
  sizeCurrent: SizeFilter;
  setSize: (size: SizeFilter) => void;
}

export const useCatalogStore = create<StoreState>((set) => ({
  sizeCurrent: '',
  setSize: (size) => set({ sizeCurrent: size }),
}));
