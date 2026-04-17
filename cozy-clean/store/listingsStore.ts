import { create } from 'zustand';
import type { Listing, FilterState, AmenityKey, FloorPlan, RoommateGender } from '../types';
import {
  getListings,
  getSavedListings,
  saveListing,
  unsaveListing,
} from '../lib/supabase';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  priceMin: null,
  priceMax: null,
  floorPlan: null,
  availableFrom: null,
  amenities: [],
  roommateGender: null,
};

interface ListingsStore {
  listings: Listing[];
  filteredListings: Listing[];
  savedIds: Set<string>;
  savedListings: Listing[];
  filters: FilterState;
  isLoading: boolean;
  isSavedLoading: boolean;
  error: string | null;

  fetchListings: () => Promise<void>;
  fetchSavedListings: (userId: string) => Promise<void>;
  toggleSave: (userId: string, listingId: string) => Promise<void>;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  applyFilters: () => void;
  isSaved: (listingId: string) => boolean;
}

export const useListingsStore = create<ListingsStore>((set, get) => ({
  listings: [],
  filteredListings: [],
  savedIds: new Set(),
  savedListings: [],
  filters: DEFAULT_FILTERS,
  isLoading: false,
  isSavedLoading: false,
  error: null,

  fetchListings: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await getListings();
      if (error) throw error;
      const listings = (data as Listing[]) ?? [];
      set({ listings, isLoading: false });
      get().applyFilters();
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchSavedListings: async (userId: string) => {
    set({ isSavedLoading: true });
    try {
      const { data, error } = await getSavedListings(userId);
      if (error) throw error;
      const items = (data ?? []) as Array<{ listing: Listing }>;
      const savedListings = items.map((item) => item.listing).filter(Boolean);
      const savedIds = new Set(savedListings.map((l) => l.id));
      set({ savedListings, savedIds, isSavedLoading: false });
    } catch (e) {
      console.error('fetchSavedListings error:', e);
      set({ isSavedLoading: false });
    }
  },

  toggleSave: async (userId: string, listingId: string) => {
    const { savedIds, savedListings, listings } = get();
    const alreadySaved = savedIds.has(listingId);

    // Optimistic update
    const newSavedIds = new Set(savedIds);
    if (alreadySaved) {
      newSavedIds.delete(listingId);
      set({
        savedIds: newSavedIds,
        savedListings: savedListings.filter((l) => l.id !== listingId),
      });
      await unsaveListing(userId, listingId);
    } else {
      newSavedIds.add(listingId);
      const listing = listings.find((l) => l.id === listingId);
      set({
        savedIds: newSavedIds,
        savedListings: listing ? [listing, ...savedListings] : savedListings,
      });
      await saveListing(userId, listingId);
    }
  },

  isSaved: (listingId: string) => get().savedIds.has(listingId),

  setFilters: (filters: Partial<FilterState>) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
    get().applyFilters();
  },

  clearFilters: () => {
    set({ filters: DEFAULT_FILTERS });
    get().applyFilters();
  },

  applyFilters: () => {
    const { listings, filters } = get();

    const filtered = listings.filter((listing) => {
      // Text search
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const matches =
          listing.building_name.toLowerCase().includes(q) ||
          listing.city.toLowerCase().includes(q) ||
          listing.title.toLowerCase().includes(q) ||
          listing.address.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Price range
      if (filters.priceMin !== null && listing.price_per_month < filters.priceMin) return false;
      if (filters.priceMax !== null && listing.price_per_month > filters.priceMax) return false;

      // Floor plan
      if (filters.floorPlan && listing.floor_plan !== filters.floorPlan) return false;

      // Amenities (listing must have ALL selected amenities)
      if (filters.amenities.length > 0) {
        const hasAll = filters.amenities.every(
          (a) =>
            listing.housing_amenities.includes(a) || listing.complex_amenities.includes(a),
        );
        if (!hasAll) return false;
      }

      // Roommate gender
      if (filters.roommateGender && listing.roommate_gender !== filters.roommateGender)
        return false;

      return true;
    });

    set({ filteredListings: filtered });
  },
}));
