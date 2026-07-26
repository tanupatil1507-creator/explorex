import { Fuel, Gauge, UsersRound } from "lucide-react";
import type { Car } from "@/types";
import { Rating } from "@/components/common/Rating";
import { formatCurrency } from "@/utils/format";

export function CarCard({ car, onSelect }: { car: Car; onSelect?: () => void }) {
  return <article className="card overflow-hidden"><div className="h-52 overflow-hidden bg-[#f4f4f4]"><img src={car.image} alt={car.name} className="image-cover transition duration-700 hover:scale-105" loading="lazy" /></div><div className="p-5"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow">{car.company}</p><h3 className="font-display mt-2 text-xl font-bold">{car.name}</h3><p className="mt-1 text-sm text-[#777]">Pick up in {car.city}</p></div><Rating value={car.rating} /></div><div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-[#666]"><span className="flex items-center gap-1 rounded-full bg-[#f7f7f7] px-3 py-1.5"><UsersRound size={14} />{car.seats} seats</span><span className="flex items-center gap-1 rounded-full bg-[#f7f7f7] px-3 py-1.5"><Gauge size={14} />{car.transmission}</span><span className="flex items-center gap-1 rounded-full bg-[#f7f7f7] px-3 py-1.5"><Fuel size={14} />{car.fuel}</span></div><div className="mt-5 flex items-end justify-between border-t border-[#eee] pt-4"><span><strong className="text-xl">{formatCurrency(car.price)}</strong><small className="text-[#777]"> / day</small></span>{onSelect && <button type="button" className="btn btn-primary !min-h-10 !px-4" onClick={onSelect}>Select car</button>}</div></div></article>;
}
