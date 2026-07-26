import type { Destination } from "@/types";
import { travelImages } from "@/config/images";

const places = [
  ["Kyoto", "Japan", "Asia", "Ancient calm, modern wonder"],
  ["Amalfi Coast", "Italy", "Europe", "Cliffside villages above the blue"],
  ["Bora Bora", "French Polynesia", "Oceania", "A lagoon made for slow days"],
  ["Marrakech", "Morocco", "Africa", "Colour, craft and desert light"],
  ["Banff", "Canada", "North America", "Wild peaks and turquoise lakes"],
  ["Santorini", "Greece", "Europe", "Sunsets over the caldera"],
  ["Ubud", "Indonesia", "Asia", "Jungle rituals and quiet luxury"],
  ["Cape Town", "South Africa", "Africa", "Ocean energy beneath the mountain"],
  ["Reykjavik", "Iceland", "Europe", "A gateway to elemental landscapes"],
  ["Queenstown", "New Zealand", "Oceania", "Adventure at the edge of the Alps"],
  ["Paris", "France", "Europe", "The art of living beautifully"],
  ["Patagonia", "Argentina", "South America", "At the end of the wild world"],
  ["Jaipur", "India", "Asia", "Palaces painted in desert rose"],
  ["Petra", "Jordan", "Middle East", "A rose city carved by time"],
  ["Lisbon", "Portugal", "Europe", "Golden streets beside the Atlantic"],
  ["Serengeti", "Tanzania", "Africa", "The wild in its purest form"],
  ["Tulum", "Mexico", "North America", "Caribbean ease meets Mayan history"],
  ["Seoul", "South Korea", "Asia", "Future-facing and deeply traditional"],
  ["Cusco", "Peru", "South America", "The high-altitude heart of the Andes"],
  ["Copenhagen", "Denmark", "Europe", "Considered design and harbour light"],
  ["Seychelles", "Seychelles", "Africa", "Granite coves and castaway calm"],
  ["New York", "United States", "North America", "The world in one electric city"],
  ["Bhutan", "Bhutan", "Asia", "Happiness high in the Himalayas"],
  ["Dubrovnik", "Croatia", "Europe", "Stone walls beside the Adriatic"],
  ["Atacama", "Chile", "South America", "Otherworldly silence under the stars"],
  ["Nairobi", "Kenya", "Africa", "Urban rhythm at safari's doorstep"],
  ["Sydney", "Australia", "Oceania", "Harbour days and coastal walks"],
  ["Hanoi", "Vietnam", "Asia", "Street-food mornings and lake-side evenings"],
  ["Zermatt", "Switzerland", "Europe", "Alpine days beneath the Matterhorn"],
  ["Rio de Janeiro", "Brazil", "South America", "Mountains, music and sea"],
  ["Muscat", "Oman", "Middle East", "Whitewashed beauty between sea and sand"],
  ["Lofoten", "Norway", "Europe", "Arctic islands beneath dancing skies"],
  ["Siem Reap", "Cambodia", "Asia", "Temple dawns and generous hospitality"],
  ["Zanzibar", "Tanzania", "Africa", "Spice-island history and warm tides"],
  ["London", "United Kingdom", "Europe", "Classic character, always evolving"],
] as const;

const budgets: Destination["budget"][] = ["Smart", "Comfort", "Luxury"];
const weather: Destination["weather"][] = ["Sunny", "Mild", "Tropical", "Cool"];
const categorySets = [
  ["Culture", "Food"], ["Beach", "Luxury"], ["Adventure", "Nature"],
  ["City", "Culture"], ["Wildlife", "Nature"], ["Family", "Beach"],
];

export const destinations: Destination[] = places.map((place, index) => ({
  id: index + 1,
  slug: `${place[0].toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index + 1}`,
  city: place[0],
  country: place[1],
  region: place[2],
  tagline: place[3],
  image: travelImages[index % travelImages.length],
  gallery: [
    travelImages[index % travelImages.length],
    travelImages[(index + 3) % travelImages.length],
    travelImages[(index + 6) % travelImages.length],
    travelImages[(index + 8) % travelImages.length],
  ],
  description: `${place[0]} rewards the curious traveller with memorable landscapes, generous local culture and moments that feel entirely your own. Our editors selected a thoughtful mix of iconic places and quieter discoveries for a journey with real texture.`,
  rating: Number((4.5 + (index % 5) * 0.1).toFixed(1)),
  reviews: 380 + index * 127,
  price: 680 + (index % 7) * 215,
  budget: budgets[index % budgets.length],
  weather: weather[index % weather.length],
  categories: categorySets[index % categorySets.length],
  bestTime: ["Mar – May", "Apr – Jun", "Sep – Nov", "Year-round"][index % 4],
  duration: [`4–6 days`, `6–8 days`, `8–12 days`][index % 3],
}));
