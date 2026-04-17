import { create } from 'zustand';

interface RoommatesStore {
  savedRoommateIds: Set<string>;
  toggleSaveRoommate: (roommateId: string) => void;
  isRoommateSaved: (roommateId: string) => boolean;
}

export const useRoommatesStore = create<RoommatesStore>((set, get) => ({
  savedRoommateIds: new Set(),

  toggleSaveRoommate: (roommateId) => {
    const savedRoommateIds = new Set(get().savedRoommateIds);
    if (savedRoommateIds.has(roommateId)) {
      savedRoommateIds.delete(roommateId);
    } else {
      savedRoommateIds.add(roommateId);
    }
    set({ savedRoommateIds });
  },

  isRoommateSaved: (roommateId) => get().savedRoommateIds.has(roommateId),
}));
