import type { Experience } from "@/types";
import { destinations } from "./destinations";
import { travelImages } from "@/config/images";

const experienceNames = [
  "Sunrise ridge walk", "Chef-led market table", "Hidden temple morning", "Private sailing day",
  "Forest canopy journey", "After-hours museum", "Wildlife conservation day", "Family surf lesson",
  "Desert camp under stars", "Artisan studio trail", "Glacier lake paddle", "Vineyard long lunch",
] as const;
const categories: Experience["category"][] = ["Adventure", "Food", "Culture", "Luxury", "Wildlife", "Family"];

export const experiences: Experience[] = Array.from({ length: 54 }, (_, index) => ({
  id: index + 1,
  title: experienceNames[index % experienceNames.length],
  location: `${destinations[index % destinations.length].city}, ${destinations[index % destinations.length].country}`,
  category: categories[index % categories.length],
  image: travelImages[(index + 2) % travelImages.length],
  price: 48 + (index % 9) * 31,
  duration: ["2.5 hours", "Half day", "Full day", "2 days"][index % 4],
  rating: Number((4.6 + (index % 4) * 0.1).toFixed(1)),
  reviews: 84 + index * 17,
  featured: index < 8,
}));
