import type { Car } from "@/types";
import { destinations } from "./destinations";

const models = ["Volvo XC40", "Polestar 2", "Mini Countryman", "Audi Q3", "Toyota RAV4", "Mercedes A-Class"];
const companies = ["Hertz Select", "Sixt Premium", "Avis Signature", "Europcar Elite"];
const carImages = [
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=84",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=84",
  "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=84",
  "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=84",
] as const;

export const cars: Car[] = Array.from({ length: 32 }, (_, index) => ({
  id: index + 1,
  name: models[index % models.length],
  company: companies[index % companies.length],
  city: destinations[index % destinations.length].city,
  image: carImages[index % carImages.length],
  seats: index % 3 === 0 ? 7 : 5,
  transmission: index % 4 === 0 ? "Manual" : "Automatic",
  fuel: (["Electric", "Hybrid", "Petrol"] as const)[index % 3],
  price: 54 + (index % 9) * 13,
  rating: Number((4.5 + (index % 5) * 0.1).toFixed(1)),
}));
