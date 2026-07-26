import { Compass } from "lucide-react";
import { Link } from "react-router-dom";

export function Logo({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`flex items-center gap-2 font-display text-xl font-extrabold tracking-[-.04em] ${light ? "text-white" : "text-[#111]"}`} aria-label="ExploreX home"><span className="grid h-9 w-9 place-items-center rounded-full bg-orange-500 text-white"><Compass size={19} strokeWidth={2.5} /></span>Explore<span className="text-orange-500">X</span></Link>;
}
