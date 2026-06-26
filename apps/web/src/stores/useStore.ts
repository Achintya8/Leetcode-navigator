import { create } from 'zustand';

interface FilterState {
  search: string;
  selectedDifficulty: string[];
  selectedTopics: string[];
  starredOnly: boolean;
  sortBy: string;
  selectedListId: string | null;
  
  setSearch: (search: string) => void;
  toggleDifficulty: (difficulty: string) => void;
  toggleTopic: (topic: string) => void;
  setStarredOnly: (starredOnly: boolean) => void;
  setSortBy: (sortBy: string) => void;
  setSelectedListId: (listId: string | null) => void;
  resetFilters: () => void;
}

export const useStore = create<FilterState>((set) => ({
  search: '',
  selectedDifficulty: [],
  selectedTopics: [],
  starredOnly: false,
  sortBy: 'number',
  selectedListId: null,

  setSearch: (search) => set({ search }),
  
  toggleDifficulty: (difficulty) =>
    set((state) => {
      const isSelected = state.selectedDifficulty.includes(difficulty);
      const next = isSelected
        ? state.selectedDifficulty.filter((d) => d !== difficulty)
        : [...state.selectedDifficulty, difficulty];
      return { selectedDifficulty: next };
    }),

  toggleTopic: (topic) =>
    set((state) => {
      const isSelected = state.selectedTopics.includes(topic);
      const next = isSelected
        ? state.selectedTopics.filter((t) => t !== topic)
        : [...state.selectedTopics, topic];
      return { selectedTopics: next };
    }),

  setStarredOnly: (starredOnly) => set({ starredOnly }),
  
  setSortBy: (sortBy) => set({ sortBy }),
  
  setSelectedListId: (selectedListId) => set({ selectedListId, starredOnly: false }), // clear starred only when switching lists

  resetFilters: () =>
    set({
      search: '',
      selectedDifficulty: [],
      selectedTopics: [],
      starredOnly: false,
      sortBy: 'number',
      selectedListId: null,
    }),
}));
