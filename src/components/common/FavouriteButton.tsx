import { Heart } from "lucide-react";

export function FavouriteButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return <button type="button" aria-label={active ? `Remove ${label} from wishlist` : `Add ${label} to wishlist`} aria-pressed={active} onClick={(event) => { event.preventDefault(); event.stopPropagation(); onClick(); }} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-[#111] shadow-md transition hover:scale-105"><Heart size={18} className={active ? "fill-orange-500 text-orange-500" : ""} /></button>;
}
