import { Star } from "lucide-react";

export function Rating({ value, reviews, light = false }: { value: number; reviews?: number; light?: boolean }) {
  if (value <= 0) return null;
  return <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${light ? "text-white" : "text-[#333]"}`}><Star size={15} className="fill-orange-500 text-orange-500" />{value.toFixed(1)}{reviews !== undefined && <span className={light ? "text-white/75" : "text-[#8b8b8b]"}>({reviews.toLocaleString()})</span>}</span>;
}
