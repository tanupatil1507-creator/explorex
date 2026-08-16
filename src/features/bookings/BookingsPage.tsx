import { CalendarDays, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/utils/format";
import type { Booking } from "@/types";

const tabs: Booking["status"][] = ["Upcoming", "Completed", "Cancelled"];

export function BookingsPage() {
  const [tab, setTab] = useState<Booking["status"]>("Upcoming");
  const user = useAppStore((state) => state.user);
  const bookings = useAppStore((state) => state.bookings);
  const items = bookings.filter((item) => item.status === tab);
  if (!user) return <main className="page-top site-container min-h-[70vh] py-20"><EmptyState title="Sign in to view bookings" message="Booking records are private account data. Public destination and itinerary browsing remains available without signing in." /><div className="mt-6 flex justify-center"><Link to="/login" className="btn btn-primary">Sign in</Link></div></main>;
  return <main className="page-top pb-24"><div className="site-container"><p className="eyebrow">Your account</p><h1 className="font-display mt-2 text-5xl font-extrabold tracking-[-.05em]">Bookings</h1><p className="section-copy mt-4">Only supplier-confirmed reservations will appear here. ExploreX does not create simulated bookings.</p><div className="mt-8 flex gap-2 overflow-x-auto border-b border-[#eee]">{tabs.map((item) => <button key={item} onClick={() => setTab(item)} className={`border-b-2 px-5 py-3 text-sm font-bold ${tab === item ? "border-orange-500 text-orange-600" : "border-transparent text-[#777]"}`}>{item}<span className="ml-2 rounded-full bg-[#f4f4f4] px-2 py-0.5 text-xs">{bookings.filter((booking) => booking.status === item).length}</span></button>)}</div><div className="mt-8 space-y-5">{items.length ? items.map((booking) => <article key={booking.id} className="card grid md:grid-cols-[230px_1fr]">{booking.image && <img src={booking.image} className="h-52 w-full object-cover md:h-full" alt={booking.title} />}<div className="p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">{booking.type}</span><h2 className="font-display mt-4 text-2xl font-bold">{booking.title}</h2>{booking.subtitle && <p className="mt-2 flex items-center gap-2 text-sm text-[#666]"><MapPin size={15} />{booking.subtitle}</p>}{booking.date && <p className="mt-2 flex items-center gap-2 text-sm text-[#666]"><CalendarDays size={15} />{booking.date}</p>}</div><div className="sm:text-right"><p className="text-xs text-[#999]">Reference {booking.id}</p><p className="mt-2 text-xl font-bold">{formatCurrency(booking.price, booking.currency)}</p></div></div></div></article>) : <EmptyState title={`No ${tab.toLowerCase()} bookings`} message="This account has no supplier-confirmed records in this category." />}</div></div></main>;
}
