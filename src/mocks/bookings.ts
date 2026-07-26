import type { Booking } from "@/types";
import { travelImages } from "@/config/images";

export const initialBookings: Booking[] = [
  { id: "EX-48291", type: "Hotel", title: "The Meridian House", subtitle: "Kyoto · 4 nights", date: "Oct 12–16, 2026", price: 1240, status: "Upcoming", image: travelImages[4] },
  { id: "EX-38104", type: "Experience", title: "Private sailing day", subtitle: "Amalfi Coast · 2 guests", date: "May 18, 2026", price: 340, status: "Completed", image: travelImages[6] },
  { id: "EX-22931", type: "Flight", title: "Aurelia Air AA 221", subtitle: "Mumbai → Paris", date: "Jan 8, 2026", price: 680, status: "Cancelled", image: travelImages[9] },
];
