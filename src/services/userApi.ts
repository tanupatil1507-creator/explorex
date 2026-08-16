import { z } from "zod";
import { apiRequest } from "@/services/http";
import { destinationSchema, experienceSchema, hotelSchema, plannerResultSchema } from "@/services/travelApi";
import type { SearchParams } from "@/types";

const userSchema = z.object({ id: z.string(), name: z.string(), email: z.string(), avatar: z.string() });
const authResponseSchema = z.object({ user: userSchema });

const favoriteSchema = z.discriminatedUnion("resourceType", [
  z.object({ id: z.string(), resourceType: z.literal("destination"), externalId: z.string(), snapshot: destinationSchema }),
  z.object({ id: z.string(), resourceType: z.literal("experience"), externalId: z.string(), snapshot: experienceSchema }),
  z.object({ id: z.string(), resourceType: z.literal("hotel"), externalId: z.string(), snapshot: hotelSchema }),
]);
const favoriteCollectionSchema = z.object({ items: z.array(favoriteSchema) });
const tripSchema = z.object({ id: z.string(), itinerary: plannerResultSchema, version: z.number() });
const tripCollectionSchema = z.object({ items: z.array(tripSchema) });
const searchSchema = z.object({
  type: z.enum(["Flights", "Hotels", "Experiences", "Cars"]),
  origin: z.string(), destination: z.string(), startDate: z.string(), endDate: z.string(), travellers: z.number(),
});
const searchCollectionSchema = z.object({ items: z.array(searchSchema) });
const bookingSchema = z.object({
  id: z.string(), type: z.enum(["Hotel", "Flight", "Experience"]), title: z.string(), subtitle: z.string(),
  date: z.string(), price: z.number(), currency: z.string(), status: z.enum(["Upcoming", "Completed", "Cancelled"]), image: z.string(),
});
const bookingCollectionSchema = z.object({ items: z.array(bookingSchema) });

export type AccountUser = z.infer<typeof userSchema>;
export type AccountFavorite = z.infer<typeof favoriteSchema>;
export type AccountTrip = z.infer<typeof tripSchema>;

export const userApi = {
  register: (values: { name: string; email: string; password: string }) =>
    apiRequest("/auth/register", authResponseSchema, { method: "POST", body: JSON.stringify(values) }),
  login: (values: { email: string; password: string }) =>
    apiRequest("/auth/login", authResponseSchema, { method: "POST", body: JSON.stringify(values) }),
  me: () => apiRequest("/auth/me", userSchema),
  logout: () => apiRequest("/auth/logout", z.undefined(), { method: "POST" }),
  favorites: () => apiRequest("/users/me/favorites", favoriteCollectionSchema),
  saveFavorite: (favorite: Omit<AccountFavorite, "id">) =>
    apiRequest("/users/me/favorites", favoriteSchema, { method: "PUT", body: JSON.stringify(favorite) }),
  removeFavorite: (resourceType: AccountFavorite["resourceType"], externalId: string | number) =>
    apiRequest(`/users/me/favorites/${resourceType}/${encodeURIComponent(String(externalId))}`, z.undefined(), { method: "DELETE" }),
  trips: () => apiRequest("/users/me/trips", tripCollectionSchema),
  bookings: () => apiRequest("/users/me/bookings", bookingCollectionSchema),
  saveTrip: (itinerary: z.infer<typeof plannerResultSchema>) =>
    apiRequest("/users/me/trips", tripSchema, { method: "PUT", body: JSON.stringify({ itinerary }) }),
  searches: () => apiRequest("/users/me/searches", searchCollectionSchema),
  saveSearch: (search: SearchParams) => apiRequest("/users/me/searches", z.undefined(), { method: "POST", body: JSON.stringify(search) }),
};
