import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Booking, SearchParams, UserProfile } from "@/types";
import { initialBookings } from "@/mocks";

type Toast = { id: number; title: string; message?: string } | null;

interface AppState {
  user: UserProfile | null;
  destinationFavourites: number[];
  experienceFavourites: number[];
  hotelFavourites: number[];
  savedTrips: string[];
  bookings: Booking[];
  recentSearches: SearchParams[];
  theme: "light" | "warm";
  toast: Toast;
  login: (user: UserProfile) => void;
  logout: () => void;
  toggleDestination: (id: number) => void;
  toggleExperience: (id: number) => void;
  toggleHotel: (id: number) => void;
  saveTrip: (id: string) => void;
  addBooking: (booking: Booking) => void;
  addRecentSearch: (search: SearchParams) => void;
  setTheme: (theme: "light" | "warm") => void;
  showToast: (title: string, message?: string) => void;
  clearToast: () => void;
}

const toggleId = (items: number[], id: number) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      destinationFavourites: [2, 7, 12],
      experienceFavourites: [3, 8],
      hotelFavourites: [1],
      savedTrips: ["japan-autumn-2026"],
      bookings: initialBookings,
      recentSearches: [],
      theme: "light",
      toast: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
      toggleDestination: (id) => set((state) => ({ destinationFavourites: toggleId(state.destinationFavourites, id) })),
      toggleExperience: (id) => set((state) => ({ experienceFavourites: toggleId(state.experienceFavourites, id) })),
      toggleHotel: (id) => set((state) => ({ hotelFavourites: toggleId(state.hotelFavourites, id) })),
      saveTrip: (id) => set((state) => ({ savedTrips: state.savedTrips.includes(id) ? state.savedTrips : [...state.savedTrips, id] })),
      addBooking: (booking) => set((state) => ({ bookings: [booking, ...state.bookings] })),
      addRecentSearch: (search) => set((state) => {
        const current = Array.isArray(state.recentSearches) ? state.recentSearches : [];
        const duplicate = (item: SearchParams) => item.type === search.type && item.origin === search.origin && item.destination === search.destination && item.startDate === search.startDate && item.travellers === search.travellers;
        return { recentSearches: [search, ...current.filter((item) => !duplicate(item))].slice(0, 6) };
      }),
      setTheme: (theme) => set({ theme }),
      showToast: (title, message) => set({ toast: { id: Date.now(), title, message } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: "explorex-store",
      partialize: ({ toast: _toast, ...state }) => state,
    },
  ),
);
