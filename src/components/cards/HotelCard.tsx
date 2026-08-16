import type { Hotel } from "@/types";
import { Rating } from "@/components/common/Rating";
import { formatCurrency } from "@/utils/format";
import { MapPin } from "lucide-react";
import { FavouriteButton } from "@/components/common/FavouriteButton";
import { useAppStore } from "@/store/useAppStore";

export function HotelCard({ hotel }: { hotel: Hotel }) {
  const favourites = useAppStore((state) => state.hotelFavourites); const toggle = useAppStore((state) => state.toggleHotel);
  return <article className="card grid overflow-hidden md:grid-cols-[220px_1fr]"><div className="relative h-52 md:h-full"><img src={hotel.image} className="image-cover" alt={hotel.name} loading="lazy" /><FavouriteButton active={favourites.includes(hotel.id)} onClick={() => { void toggle(hotel); }} label={hotel.name} /></div><div className="flex flex-col p-5"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow">Stay</p><h3 className="font-display mt-2 text-xl font-bold">{hotel.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-[#777]"><MapPin size={14} />{hotel.city}</p></div><Rating value={hotel.rating} /></div><div className="mt-4 flex flex-wrap gap-2">{hotel.amenities.map((item) => <span key={item} className="rounded-full bg-[#f7f7f7] px-3 py-1 text-xs font-bold text-[#666]">{item}</span>)}</div><div className="mt-auto pt-5"><span>{hotel.price > 0 ? <><strong className="text-xl">{formatCurrency(hotel.price)}</strong><small className="text-[#777]"> / price level estimate</small></> : <strong>Check current rates</strong>}</span></div></div></article>;
}
