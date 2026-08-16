import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { useState } from "react";
import type { PublicBootstrap } from "@/services/publicContentApi";
import { SectionHeading } from "./SectionHeading";

export function Testimonials({ items }: { items: PublicBootstrap["testimonials"] }) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  const testimonial = items[Math.min(active, items.length - 1)];
  return <section className="section-space bg-[#111] text-white"><div className="site-container"><SectionHeading eyebrow="Traveller stories" title="Journeys people keep talking about." copy="Published feedback from ExploreX travellers." /><div className="grid items-center gap-12 lg:grid-cols-[1.25fr_.75fr]"><motion.blockquote key={testimonial.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="relative"><Quote size={54} className="text-orange-500" fill="currentColor" /><p className="font-display mt-6 max-w-3xl text-3xl font-semibold leading-[1.35] tracking-[-.035em] md:text-4xl">“{testimonial.quote}”</p><div className="mt-8 flex items-center gap-4"><img className="h-14 w-14 rounded-full object-cover" src={testimonial.avatar} alt={testimonial.name} /><div><cite className="not-italic font-bold">{testimonial.name}</cite><p className="text-sm text-white/55">{testimonial.role} · {testimonial.trip}</p></div></div></motion.blockquote><div className="grid grid-cols-2 gap-3">{items.slice(0, 4).map((item, index) => <button key={item.id} onClick={() => setActive(index)} className={`rounded-2xl border p-4 text-left transition ${active === index ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5 hover:border-white/25"}`}><div className="flex gap-1 text-orange-500">{Array.from({ length: 5 }, (_, star) => <Star key={star} size={12} fill="currentColor" />)}</div><p className="mt-3 text-sm font-bold">{item.trip}</p><p className="mt-1 text-xs text-white/50">{item.name}</p></button>)}</div></div></div></section>;
}
