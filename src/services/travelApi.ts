import { z } from "zod";
import { apiRequest, queryString } from "@/services/http";
import type { SearchParams } from "@/types";

const id = z.union([z.string(), z.number()]);

export const destinationSchema = z.object({
  id,
  slug: z.string(),
  city: z.string(),
  country: z.string(),
  region: z.string(),
  image: z.string(),
  gallery: z.array(z.string()),
  tagline: z.string(),
  description: z.string(),
  rating: z.number(),
  reviews: z.number(),
  price: z.number(),
  budget: z.enum(["Smart", "Comfort", "Luxury"]),
  weather: z.enum(["Sunny", "Mild", "Tropical", "Cool"]).nullable(),
  categories: z.array(z.string()),
  bestTime: z.string(),
  duration: z.string(),
});

export const experienceSchema = z.object({
  id,
  title: z.string(),
  location: z.string(),
  category: z.enum(["Adventure", "Food", "Wildlife", "Culture", "Luxury", "Family"]),
  image: z.string(),
  price: z.number(),
  duration: z.string(),
  rating: z.number(),
  reviews: z.number(),
  featured: z.boolean().optional(),
});

export const hotelSchema = z.object({
  id,
  name: z.string(),
  city: z.string(),
  image: z.string(),
  price: z.number(),
  rating: z.number(),
  reviews: z.number(),
  amenities: z.array(z.string()),
});

const flightSchema = z.object({
  id,
  airline: z.string(),
  code: z.string(),
  origin: z.string(),
  destination: z.string(),
  depart: z.string(),
  arrive: z.string(),
  duration: z.string(),
  stops: z.number(),
  price: z.number(),
});

const carSchema = z.object({
  id,
  name: z.string(),
  company: z.string(),
  city: z.string(),
  image: z.string(),
  seats: z.number(),
  transmission: z.enum(["Automatic", "Manual"]),
  fuel: z.enum(["Electric", "Hybrid", "Petrol"]),
  price: z.number(),
  rating: z.number(),
});

const destinationPageSchema = z.object({
  items: z.array(destinationSchema),
  total: z.number(),
  filters: z.object({
    countries: z.array(z.string()),
    budgets: z.array(z.string()),
    weather: z.array(z.string()),
    categories: z.array(z.string()),
  }),
  nextPageToken: z.string().nullable().optional(),
});

const experiencePageSchema = z.object({
  items: z.array(experienceSchema),
  total: z.number(),
  categories: z.array(z.string()),
  nextPageToken: z.string().nullable().optional(),
});

const hotelPageSchema = z.object({
  items: z.array(hotelSchema),
  total: z.number(),
  nextPageToken: z.string().nullable().optional(),
});

const nearbyPageSchema = z.object({
  places: z.array(experienceSchema),
  attractions: z.array(experienceSchema),
  hotels: z.array(hotelSchema),
});

const locationSchema = z.object({ id: z.string(), label: z.string() });
export const plannerResultSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  durationDays: z.number(),
  route: z.string(),
  estimatedPerPerson: z.number(),
  currency: z.string(),
  days: z.array(z.object({
    day: z.number(),
    title: z.string(),
    place: z.string(),
    activities: z.array(z.object({ time: z.string(), title: z.string(), description: z.string(), placeQuery: z.string() })),
  })),
  budget: z.array(z.object({
    label: z.string(),
    amount: z.number(),
    unitCost: z.number().nullable().optional(),
    quantity: z.number().nullable().optional(),
    unit: z.string().nullable().optional(),
  })),
  citations: z.array(z.object({ title: z.string(), url: z.url() })),
  generatedBy: z.string(),
});
export type PlannerResult = z.infer<typeof plannerResultSchema>;
const searchResultSchema = z.array(z.union([flightSchema, hotelSchema, experienceSchema, carSchema]));

export const travelApi = {
  destinations: (options: { query?: string; limit?: number; pageToken?: string } = {}) =>
    apiRequest(`/catalog/destinations${queryString(options)}`, destinationPageSchema),
  destination: (slug: string) =>
    apiRequest(`/catalog/destinations/${encodeURIComponent(slug)}`, destinationSchema),
  experiences: (options: { query?: string; location?: string; limit?: number; pageToken?: string } = {}) =>
    apiRequest(`/catalog/experiences${queryString(options)}`, experiencePageSchema),
  hotels: (options: { location: string; limit?: number; pageToken?: string }) =>
    apiRequest(`/catalog/hotels${queryString(options)}`, hotelPageSchema),
  locations: (query: string) =>
    apiRequest(`/catalog/locations${queryString({ query })}`, z.array(locationSchema)),
  nearby: (options: { query?: string; latitude?: number; longitude?: number; radius?: number; limit?: number }) =>
    apiRequest(`/catalog/nearby${queryString(options)}`, nearbyPageSchema),
  search: (params: SearchParams) =>
    apiRequest(
      `/search${queryString({ type: params.type, destination: params.destination, origin: params.origin, startDate: params.startDate, endDate: params.endDate, travellers: params.travellers })}`,
      searchResultSchema,
    ),
  generatePlan: (prompt: string) => apiRequest(
    "/planner/generate",
    plannerResultSchema,
    { method: "POST", body: JSON.stringify({ prompt, travellers: 1, currency: "USD" }) },
    210_000,
  ),
};

export type NearbyResult = z.infer<typeof nearbyPageSchema>;
