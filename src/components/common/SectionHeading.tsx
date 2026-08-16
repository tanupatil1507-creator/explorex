import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, copy, link, linkLabel = "View all", light = false }: { eyebrow: string; title: string; copy?: string; link?: string; linkLabel?: string; light?: boolean }) {
  return <div className="mb-10 flex items-end justify-between gap-8"><div className="max-w-2xl"><p className="eyebrow">{eyebrow}</p><h2 className={`section-title ${light ? "!text-white" : ""}`}>{title}</h2>{copy && <p className={`section-copy mt-4 max-w-xl ${light ? "!text-white/60" : ""}`}>{copy}</p>}</div>{link && <Link className="hidden items-center gap-2 font-bold text-orange-600 sm:flex" to={link}>{linkLabel}<ArrowRight size={18} /></Link>}</div>;
}
