import type { Hotel } from "@/types";
import { Rating } from "@/components/common/Rating";
import { formatCurrency } from "@/utils/format";
import { BedDouble, MapPin } from "lucide-react";

export function HotelCard({ hotel, onBook }: { hotel: Hotel; onBook?: () => void }) {
  return <article className="card grid overflow-hidden md:grid-cols-[220px_1fr]"><div className="h-52 md:h-full"><img src={hotel.image} className="image-cover" alt={hotel.name} loading="lazy" /></div><div className="flex flex-col p-5"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow">Boutique stay</p><h3 className="font-display mt-2 text-xl font-bold">{hotel.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-[#777]"><MapPin size={14} />{hotel.city}</p></div><Rating value={hotel.rating} /></div><div className="mt-4 flex flex-wrap gap-2">{hotel.amenities.map((item) => <span key={item} className="rounded-full bg-[#f7f7f7] px-3 py-1 text-xs font-bold text-[#666]">{item}</span>)}</div><div className="mt-auto flex items-end justify-between pt-5"><span><strong className="text-xl">{formatCurrency(hotel.price)}</strong><small className="text-[#777]"> / night</small></span>{onBook && <button onClick={onBook} className="btn btn-primary !min-h-10 !px-4"><BedDouble size={16} />Reserve</button>}</div></div></article>;
}
