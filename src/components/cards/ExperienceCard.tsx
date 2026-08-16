import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import type { Experience } from "@/types";
import { Rating } from "@/components/common/Rating";
import { FavouriteButton } from "@/components/common/FavouriteButton";
import { useAppStore } from "@/store/useAppStore";

export function ExperienceCard({ experience }: { experience: Experience }) {
  const favourites = useAppStore((state) => state.experienceFavourites);
  const toggle = useAppStore((state) => state.toggleExperience);
  return <motion.article whileHover={{ y: -6 }} className="card group h-full">
    <div className="relative h-56 overflow-hidden"><img src={experience.image} className="image-cover transition duration-700 group-hover:scale-105" alt={experience.title} loading="lazy" /><FavouriteButton active={favourites.includes(experience.id)} onClick={() => { void toggle(experience); }} label={experience.title} /><span className="absolute bottom-3 left-3 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-bold text-white">{experience.category}</span></div>
    <div className="p-5"><h3 className="font-display text-lg font-bold">{experience.title}</h3><p className="mt-2 flex items-center gap-1 text-sm text-[#777]"><MapPin size={14} />{experience.location}</p><div className="mt-4"><Rating value={experience.rating} reviews={experience.reviews} /></div><div className="mt-5 border-t border-[#f0f0f0] pt-4"><span className="text-sm font-bold text-[#555]">Check venue for current details</span></div></div>
  </motion.article>;
}
