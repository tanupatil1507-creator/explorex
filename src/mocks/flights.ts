import type { Flight } from "@/types";
import { destinations } from "./destinations";

const airlines = ["Aurelia Air", "Emirates", "Singapore Airlines", "Lufthansa", "Air France", "Qatar Airways", "IndiGo", "Qantas"];

export const flights: Flight[] = Array.from({ length: 108 }, (_, index) => {
  const origin = destinations[index % destinations.length].city;
  const destination = destinations[(index + 7) % destinations.length].city;
  const hour = 6 + (index % 12);
  return {
    id: index + 1,
    airline: airlines[index % airlines.length],
    code: `${airlines[index % airlines.length].slice(0, 2).toUpperCase()} ${201 + index}`,
    origin,
    destination,
    depart: `${String(hour).padStart(2, "0")}:20`,
    arrive: `${String((hour + 4 + (index % 5)) % 24).padStart(2, "0")}:45`,
    duration: `${4 + (index % 8)}h ${15 + (index % 3) * 10}m`,
    stops: index % 4 === 0 ? 1 : 0,
    price: 260 + (index % 15) * 59,
  };
});
