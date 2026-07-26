import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { Destination } from "@/types";
import { formatCurrency } from "@/utils/format";
import { useAppStore } from "@/store/useAppStore";
import { FavouriteButton } from "@/components/common/FavouriteButton";
import { Rating } from "@/components/common/Rating";

export function DestinationCard({ destination }: { destination: Destination }) {
  const favourites = useAppStore((state) => state.destinationFavourites);
  const toggle = useAppStore((state) => state.toggleDestination);
  return <motion.article whileHover={{ y: -6 }} transition={{ duration: .25 }} className="card group h-full">
    <Link to={`/destinations/${destination.slug}`} className="block h-full">
      <div className="relative h-60 overflow-hidden"><img className="image-cover transition duration-700 group-hover:scale-105" src={destination.image} alt={`${destination.city}, ${destination.country}`} loading="lazy" /><FavouriteButton active={favourites.includes(destination.id)} onClick={() => toggle(destination.id)} label={destination.city} /><span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-orange-600">{destination.categories[0]}</span></div>
      <div className="p-5"><div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-xl font-bold">{destination.city}</h3><p className="mt-1 flex items-center gap-1 text-sm text-[#777]"><MapPin size={14} />{destination.country}</p></div><Rating value={destination.rating} /></div><p className="line-clamp-2 mt-4 text-sm leading-6 text-[#666]">{destination.tagline}</p><div className="mt-5 flex items-end justify-between border-t border-[#f0f0f0] pt-4"><span className="text-sm text-[#777]">From <strong className="text-lg text-[#111]">{formatCurrency(destination.price)}</strong></span><span className="text-xs font-bold text-[#777]">{destination.duration}</span></div></div>
    </Link>
  </motion.article>;
}
