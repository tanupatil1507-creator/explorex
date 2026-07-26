import type { BlogPost, Testimonial, UserProfile } from "@/types";
import { travelImages } from "@/config/images";

const people = ["Maya Chen", "Noah Williams", "Sofia Patel", "Theo Martin", "Amara Okafor", "Lena Rossi", "Aarav Mehta", "Camille Reed", "Jules Kim", "Nina Sørensen"];
const quotes = [
  "ExploreX found the places I would never have known to search for. The whole journey felt considered, never over-planned.",
  "Our itinerary had the rare balance of iconic sights and unhurried afternoons. It felt like a brilliant friend planned it.",
  "From the first idea to the final booking, everything was clear, calm and genuinely exciting.",
  "The AI planner understood how we travel as a family and gave everyone something to look forward to.",
];

export const testimonials: Testimonial[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  name: people[index % people.length],
  role: ["Creative director", "Architect", "Founder", "Photographer"][index % 4],
  avatar: `https://i.pravatar.cc/160?img=${index + 11}`,
  quote: quotes[index % quotes.length],
  trip: ["Japan in spring", "Italian coast", "Morocco escape", "New Zealand family adventure"][index % 4],
}));

const titles = ["The quiet side of Kyoto", "A long weekend on the Amalfi Coast", "How to travel well, not fast", "The new safari etiquette", "Six meals worth flying for"];
export const blogs: BlogPost[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  slug: `journal-story-${index + 1}`,
  title: titles[index % titles.length],
  category: ["Field Notes", "Food", "Slow Travel", "Wildlife"][index % 4],
  image: travelImages[(index + 4) % travelImages.length],
  excerpt: "A practical, beautifully observed guide for seeing more by doing less.",
  readTime: `${5 + (index % 6)} min read`,
  date: `Jul ${22 - (index % 18)}, 2026`,
}));

export const users: UserProfile[] = Array.from({ length: 10 }, (_, index) => ({
  name: people[index],
  email: people[index].toLowerCase().replace(" ", ".") + "@example.com",
  avatar: `https://i.pravatar.cc/160?img=${index + 20}`,
}));
