import type { Hotel } from "@/types";
import { destinations } from "./destinations";
import { travelImages } from "@/config/images";

const names = ["The Meridian House", "Amanu Retreat", "Casa Sol", "North & Pine", "The Maris", "Atelier Hotel", "One Harbour", "Silva Lodge"];

export const hotels: Hotel[] = Array.from({ length: 56 }, (_, index) => ({
  id: index + 1,
  name: names[index % names.length],
  city: destinations[index % destinations.length].city,
  image: travelImages[(index + 5) % travelImages.length],
  price: 145 + (index % 11) * 47,
  rating: Number((4.4 + (index % 6) * 0.1).toFixed(1)),
  reviews: 210 + index * 22,
  amenities: [["Breakfast", "Pool", "Spa"], ["Wi-Fi", "City view", "Gym"], ["Beach", "Transfers", "Dining"]][index % 3],
}));
