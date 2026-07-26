import { motion } from "framer-motion";
import { ArrowDown, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { images, travelImages } from "@/config/images";
import { SearchWidget } from "@/components/search/SearchWidget";

export function HeroBanner() {
  return <section className="relative min-h-[860px] overflow-hidden bg-[#111] text-white">
    <div className="absolute inset-0"><img src={images.hero} alt="Mount Fuji rising beyond a tranquil Japanese lake" className="image-cover opacity-80" /><div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,.78)_0%,rgba(10,10,10,.38)_48%,rgba(10,10,10,.1)_100%)]" /><div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/50 to-transparent" /></div>
    <div className="site-container relative z-10 flex min-h-[860px] flex-col justify-center pt-24"><motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75 }} className="max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] backdrop-blur"><Sparkles size={15} className="text-orange-400" /> Intelligent travel, beautifully human</span><h1 className="font-display mt-7 text-[clamp(3.25rem,8vw,7rem)] font-extrabold leading-[.91] tracking-[-.065em]">Go where you feel <span className="text-orange-500">alive.</span></h1><p className="mt-6 max-w-xl text-lg leading-8 text-white/76">Explore extraordinary places, build meaningful itineraries and book the details — all with a thoughtful AI travel companion.</p></motion.div>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: .65 }} className="relative z-20 mt-10 max-w-5xl"><SearchWidget /></motion.div>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/70"><span className="flex items-center gap-2"><ShieldCheck size={17} className="text-orange-400" /> Verified stays & experiences</span><span className="flex items-center gap-2"><MapPin size={17} className="text-orange-400" /> 180+ countries</span><span>Trusted by 64,000+ travellers</span></div>
      <div className="pointer-events-none absolute bottom-8 right-0 z-10 hidden items-end gap-3 xl:flex"><div className="relative h-44 w-32 overflow-hidden rounded-2xl border border-white/25"><img src={travelImages[6]} className="image-cover" alt="Italian coastline" /></div><div className="relative h-56 w-40 overflow-hidden rounded-2xl border border-white/25"><img src={travelImages[4]} className="image-cover" alt="Asian temple" /></div></div>
      <a href="#discover" className="absolute bottom-8 left-0 hidden items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-white/65 md:flex"><span className="grid h-9 w-9 place-items-center rounded-full border border-white/25"><ArrowDown size={15} /></span>Scroll to explore</a>
    </div>
  </section>;
}
