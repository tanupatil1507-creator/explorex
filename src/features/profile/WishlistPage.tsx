import { Heart, Hotel as HotelIcon, MapPin, Sparkles } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppStore } from "@/store/useAppStore";

const tabs = [{ name: "Destinations", icon: MapPin }, { name: "Experiences", icon: Sparkles }, { name: "Hotels", icon: HotelIcon }] as const;

export function WishlistPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("Destinations"); const destinationItems = useAppStore((state) => state.favouriteDestinations); const experienceItems = useAppStore((state) => state.favouriteExperiences); const hotelItems = useAppStore((state) => state.favouriteHotels);
  const user = useAppStore((state) => state.user); const authReady = useAppStore((state) => state.authReady);
  if (!authReady) return <main className="page-top site-container py-24"><p className="eyebrow">Loading wishlist</p></main>;
  if (!user) return <Navigate to="/login" replace />;
  const empty = tab === "Destinations" ? !destinationItems.length : tab === "Experiences" ? !experienceItems.length : !hotelItems.length;
  return <main className="page-top pb-24"><div className="site-container"><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-orange-600"><Heart fill="currentColor" /></span><div><p className="eyebrow">Saved for later</p><h1 className="font-display mt-1 text-5xl font-extrabold tracking-[-.05em]">Your wishlist</h1></div></div><div className="mt-9 flex gap-2 border-b border-[#eee]">{tabs.map(({ name, icon: Icon }) => <button key={name} onClick={() => setTab(name)} className={`flex items-center gap-2 border-b-2 px-5 py-3 font-bold ${tab === name ? "border-orange-500 text-orange-600" : "border-transparent text-[#777]"}`}><Icon size={17} />{name}</button>)}</div><div className="mt-8">{empty ? <EmptyState title="Your wishlist is waiting" message="Tap the heart on any place or experience to keep it close." /> : tab === "Destinations" ? <div className="grid-3">{destinationItems.map((item) => <DestinationCard key={item.id} destination={item} />)}</div> : tab === "Experiences" ? <div className="grid-3">{experienceItems.map((item) => <ExperienceCard key={item.id} experience={item} />)}</div> : <div className="grid gap-5 lg:grid-cols-2">{hotelItems.map((item) => <HotelCard key={item.id} hotel={item} />)}</div>}</div></div></main>;
}
