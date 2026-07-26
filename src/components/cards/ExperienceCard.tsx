import { motion } from "framer-motion";
import { Clock3, MapPin } from "lucide-react";
import type { Experience } from "@/types";
import { formatCurrency } from "@/utils/format";
import { Rating } from "@/components/common/Rating";
import { FavouriteButton } from "@/components/common/FavouriteButton";
import { useAppStore } from "@/store/useAppStore";

export function ExperienceCard({ experience, onBook }: { experience: Experience; onBook?: (experience: Experience) => void }) {
  const favourites = useAppStore((state) => state.experienceFavourites);
  const toggle = useAppStore((state) => state.toggleExperience);
  return <motion.article whileHover={{ y: -6 }} className="card group h-full">
    <div className="relative h-56 overflow-hidden"><img src={experience.image} className="image-cover transition duration-700 group-hover:scale-105" alt={experience.title} loading="lazy" /><FavouriteButton active={favourites.includes(experience.id)} onClick={() => toggle(experience.id)} label={experience.title} /><span className="absolute bottom-3 left-3 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-bold text-white">{experience.category}</span></div>
    <div className="p-5"><h3 className="font-display text-lg font-bold">{experience.title}</h3><p className="mt-2 flex items-center gap-1 text-sm text-[#777]"><MapPin size={14} />{experience.location}</p><div className="mt-4 flex items-center justify-between"><Rating value={experience.rating} reviews={experience.reviews} /><span className="flex items-center gap-1 text-xs font-bold text-[#777]"><Clock3 size={14} />{experience.duration}</span></div><div className="mt-5 flex items-center justify-between border-t border-[#f0f0f0] pt-4"><span><strong className="text-lg">{formatCurrency(experience.price)}</strong> <small className="text-[#777]">/ person</small></span>{onBook && <button onClick={() => onBook(experience)} className="font-bold text-orange-600 hover:text-orange-700">Book</button>}</div></div>
  </motion.article>;
}
