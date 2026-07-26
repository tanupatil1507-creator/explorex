import { cars, experiences, flights, hotels } from "@/mocks";
import type { SearchParams } from "@/types";
import { sleep } from "@/utils/format";

export const mockApi = {
  async search(params: SearchParams) {
    await sleep(650);
    const query = params.destination.trim().toLowerCase();
    if (params.type === "Flights") {
      const matches = flights.filter((item) => !query || item.destination.toLowerCase().includes(query));
      return matches.length ? matches.slice(0, 16) : flights.slice(0, 16);
    }
    if (params.type === "Hotels") {
      const matches = hotels.filter((item) => !query || item.city.toLowerCase().includes(query));
      return matches.length ? matches.slice(0, 16) : hotels.slice(0, 16);
    }
    if (params.type === "Experiences") {
      const matches = experiences.filter((item) => !query || item.location.toLowerCase().includes(query));
      return matches.length ? matches.slice(0, 16) : experiences.slice(0, 16);
    }
    const matches = cars.filter((item) => !query || `${item.city} ${item.name} ${item.company}`.toLowerCase().includes(query));
    return matches.length ? matches.slice(0, 16) : cars.slice(0, 16);
  },
  async login(email: string) {
    await sleep(700);
    return { name: email.split("@")[0].split(/[._-]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "), email, avatar: "https://i.pravatar.cc/160?img=12" };
  },
};
