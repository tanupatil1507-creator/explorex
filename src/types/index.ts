export type BudgetLevel = "Smart" | "Comfort" | "Luxury";
export type WeatherType = "Sunny" | "Mild" | "Tropical" | "Cool";
export type EntityId = string | number;

export interface Destination {
  id: EntityId;
  slug: string;
  city: string;
  country: string;
  region: string;
  image: string;
  gallery: string[];
  tagline: string;
  description: string;
  rating: number;
  reviews: number;
  price: number;
  budget: BudgetLevel;
  weather: WeatherType | null;
  categories: string[];
  bestTime: string;
  duration: string;
}

export interface Experience {
  id: EntityId;
  title: string;
  location: string;
  category: "Adventure" | "Food" | "Wildlife" | "Culture" | "Luxury" | "Family";
  image: string;
  price: number;
  duration: string;
  rating: number;
  reviews: number;
  featured?: boolean;
}

export interface Hotel {
  id: EntityId;
  name: string;
  city: string;
  image: string;
  price: number;
  rating: number;
  reviews: number;
  amenities: string[];
}

export interface Flight {
  id: EntityId;
  airline: string;
  code: string;
  origin: string;
  destination: string;
  depart: string;
  arrive: string;
  duration: string;
  stops: number;
  price: number;
}

export interface Car {
  id: EntityId;
  name: string;
  company: string;
  city: string;
  image: string;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuel: "Electric" | "Hybrid" | "Petrol";
  price: number;
  rating: number;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  quote: string;
  trip: string;
}

export interface Booking {
  id: string;
  type: "Hotel" | "Flight" | "Experience";
  title: string;
  subtitle: string;
  date: string;
  price: number;
  currency: string;
  status: "Upcoming" | "Completed" | "Cancelled";
  image: string;
}

export interface SearchParams {
  type: "Flights" | "Hotels" | "Experiences" | "Cars";
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  travellers: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
}
