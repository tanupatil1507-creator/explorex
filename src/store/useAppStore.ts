import { create } from "zustand";
import { persist } from "zustand/middleware";
import { userApi, type AccountFavorite, type AccountTrip } from "@/services/userApi";
import type { PlannerResult } from "@/services/travelApi";
import type { Booking, Destination, EntityId, Experience, Hotel, SearchParams, UserProfile } from "@/types";

type Toast = { id: number; title: string; message?: string } | null;

interface AppState {
  user: UserProfile | null;
  authReady: boolean;
  destinationFavourites: EntityId[];
  experienceFavourites: EntityId[];
  hotelFavourites: EntityId[];
  favouriteDestinations: Destination[];
  favouriteExperiences: Experience[];
  favouriteHotels: Hotel[];
  savedTrips: string[];
  savedTripItems: PlannerResult[];
  bookings: Booking[];
  recentSearches: SearchParams[];
  theme: "light" | "warm";
  toast: Toast;
  hydrateAccount: (user: UserProfile, favorites?: AccountFavorite[], trips?: AccountTrip[], searches?: SearchParams[], bookings?: Booking[]) => void;
  clearAccount: () => void;
  logout: () => Promise<void>;
  toggleDestination: (item: Destination) => Promise<void>;
  toggleExperience: (item: Experience) => Promise<void>;
  toggleHotel: (item: Hotel) => Promise<void>;
  saveTrip: (trip: PlannerResult) => Promise<void>;
  addRecentSearch: (search: SearchParams) => Promise<void>;
  setTheme: (theme: "light" | "warm") => void;
  showToast: (title: string, message?: string) => void;
  clearToast: () => void;
}

const emptyAccountState = {
  user: null,
  destinationFavourites: [] as EntityId[],
  experienceFavourites: [] as EntityId[],
  hotelFavourites: [] as EntityId[],
  favouriteDestinations: [] as Destination[],
  favouriteExperiences: [] as Experience[],
  favouriteHotels: [] as Hotel[],
  savedTrips: [] as string[],
  savedTripItems: [] as PlannerResult[],
  bookings: [] as Booking[],
  recentSearches: [] as SearchParams[],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...emptyAccountState,
      authReady: false,
      theme: "light",
      toast: null,
      hydrateAccount: (user, favorites = [], trips = [], searches = [], bookings = []) => {
        const destinations = favorites.filter((item) => item.resourceType === "destination").map((item) => item.snapshot);
        const experiences = favorites.filter((item) => item.resourceType === "experience").map((item) => item.snapshot);
        const hotels = favorites.filter((item) => item.resourceType === "hotel").map((item) => item.snapshot);
        set({
          ...emptyAccountState,
          user,
          authReady: true,
          favouriteDestinations: destinations,
          favouriteExperiences: experiences,
          favouriteHotels: hotels,
          destinationFavourites: destinations.map((item) => item.id),
          experienceFavourites: experiences.map((item) => item.id),
          hotelFavourites: hotels.map((item) => item.id),
          savedTrips: trips.map((item) => item.itinerary.id),
          savedTripItems: trips.map((item) => item.itinerary),
          recentSearches: searches.slice(0, 20),
          bookings,
        });
      },
      clearAccount: () => set({ ...emptyAccountState, authReady: true }),
      logout: async () => {
        try { await userApi.logout(); } finally { set({ ...emptyAccountState, authReady: true }); }
      },
      toggleDestination: async (item) => {
        const state = get();
        if (!state.user) { state.showToast("Sign in to save places", "Your wishlist will then follow you across devices."); return; }
        const active = state.destinationFavourites.includes(item.id);
        set({
          destinationFavourites: active ? state.destinationFavourites.filter((id) => id !== item.id) : [...state.destinationFavourites, item.id],
          favouriteDestinations: active ? state.favouriteDestinations.filter((saved) => saved.id !== item.id) : [item, ...state.favouriteDestinations],
        });
        try {
          if (active) await userApi.removeFavorite("destination", item.id);
          else await userApi.saveFavorite({ resourceType: "destination", externalId: String(item.id), snapshot: item });
        } catch {
          set({ destinationFavourites: state.destinationFavourites, favouriteDestinations: state.favouriteDestinations });
          state.showToast("Could not update wishlist", "Please try again.");
        }
      },
      toggleExperience: async (item) => {
        const state = get();
        if (!state.user) { state.showToast("Sign in to save experiences", "Your wishlist will then follow you across devices."); return; }
        const active = state.experienceFavourites.includes(item.id);
        set({
          experienceFavourites: active ? state.experienceFavourites.filter((id) => id !== item.id) : [...state.experienceFavourites, item.id],
          favouriteExperiences: active ? state.favouriteExperiences.filter((saved) => saved.id !== item.id) : [item, ...state.favouriteExperiences],
        });
        try {
          if (active) await userApi.removeFavorite("experience", item.id);
          else await userApi.saveFavorite({ resourceType: "experience", externalId: String(item.id), snapshot: item });
        } catch {
          set({ experienceFavourites: state.experienceFavourites, favouriteExperiences: state.favouriteExperiences });
          state.showToast("Could not update wishlist", "Please try again.");
        }
      },
      toggleHotel: async (item) => {
        const state = get();
        if (!state.user) { state.showToast("Sign in to save hotels", "Your wishlist will then follow you across devices."); return; }
        const active = state.hotelFavourites.includes(item.id);
        set({
          hotelFavourites: active ? state.hotelFavourites.filter((id) => id !== item.id) : [...state.hotelFavourites, item.id],
          favouriteHotels: active ? state.favouriteHotels.filter((saved) => saved.id !== item.id) : [item, ...state.favouriteHotels],
        });
        try {
          if (active) await userApi.removeFavorite("hotel", item.id);
          else await userApi.saveFavorite({ resourceType: "hotel", externalId: String(item.id), snapshot: item });
        } catch {
          set({ hotelFavourites: state.hotelFavourites, favouriteHotels: state.favouriteHotels });
          state.showToast("Could not update wishlist", "Please try again.");
        }
      },
      saveTrip: async (trip) => {
        const state = get();
        if (!state.user) { state.showToast("Sign in to save this trip", "Saved trips will follow you across devices."); return; }
        if (state.savedTrips.includes(trip.id)) return;
        set({ savedTrips: [...state.savedTrips, trip.id], savedTripItems: [trip, ...state.savedTripItems] });
        try { await userApi.saveTrip(trip); state.showToast("Trip saved", "This plan is now stored with your account."); }
        catch {
          set({ savedTrips: state.savedTrips, savedTripItems: state.savedTripItems });
          state.showToast("Could not save trip", "Please try again.");
        }
      },
      addRecentSearch: async (search) => {
        const state = get();
        const duplicate = (item: SearchParams) => item.type === search.type && item.origin === search.origin && item.destination === search.destination && item.startDate === search.startDate && item.travellers === search.travellers;
        set({ recentSearches: [search, ...state.recentSearches.filter((item) => !duplicate(item))].slice(0, 20) });
        if (state.user) {
          try { await userApi.saveSearch(search); }
          catch { state.showToast("Search history was not saved", "Your results are still available on this device."); }
        }
      },
      setTheme: (theme) => set({ theme }),
      showToast: (title, message) => set({ toast: { id: Date.now(), title, message } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: "explorex-store",
      version: 2,
      partialize: (state) => ({ theme: state.theme }),
      migrate: (persisted) => ({ theme: (persisted as { theme?: "light" | "warm" } | null)?.theme || "light" }),
    },
  ),
);
