import { ArrowRight, Clock3, Route, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { publicContentApi, type CuratedItinerary } from "@/services/publicContentApi";
import { ItineraryChatCTA } from "@/features/itinerary/ItineraryChatCTA";

export function CuratedItinerariesPage() {
  const [items, setItems] = useState<CuratedItinerary[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    publicContentApi.itineraries().then((result) => { if (active) setItems(result.items); }).catch(() => { if (active) setItems([]); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <main className="page-top pb-24"><div className="site-container"><div className="grid items-start gap-9 lg:grid-cols-[1fr_460px]"><div className="max-w-3xl"><p className="eyebrow">Published ExploreX routes</p><h1 className="font-display mt-3 text-5xl font-extrabold tracking-[-.055em] sm:text-7xl">Curated starting points.</h1><p className="section-copy mt-5">Browse a maintained public route, inspect every day, or describe the trip you want and let ExploreX AI create a new itinerary.</p></div><ItineraryChatCTA initialPrompt="Create a 7-day itinerary with a relaxed pace, a clear route, local highlights, practical transport, hotel-area suggestions, and conservative per-person budget estimates." title="Chat with ExploreX AI" /></div>{loading ? <div className="mt-10"><CardSkeleton count={3} /></div> : items.length ? <div className="grid-3 mt-10">{items.map((item) => { const aiPrompt = `Create a personalized ${item.itinerary.durationDays}-day version of "${item.itinerary.title}" following ${item.itinerary.route}. Keep a balanced pace and include practical transport, local highlights, hotel-area suggestions, and conservative budget estimates.`; return <article key={item.slug} className="card group h-full"><div className="h-64 overflow-hidden"><img src={item.image} alt={item.itinerary.title} className="image-cover transition duration-700 group-hover:scale-105" /></div><div className="p-6"><div className="flex flex-wrap gap-2">{item.tags.map((tag) => <span key={tag} className="chip">{tag}</span>)}</div><h2 className="font-display mt-5 text-2xl font-bold">{item.itinerary.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-6 text-[#666]">{item.itinerary.summary}</p><div className="mt-5 flex flex-wrap gap-4 text-xs font-bold text-[#666]"><span className="flex items-center gap-1"><Clock3 size={14} />{item.itinerary.durationDays} days</span><span className="flex items-center gap-1"><Route size={14} />{item.itinerary.route}</span></div><div className="mt-6 flex items-center justify-between gap-3 border-t border-[#eee] pt-5"><Link to={`/planner?prompt=${encodeURIComponent(aiPrompt)}&auto=1`} className="inline-flex items-center gap-2 text-sm font-bold text-orange-600"><Sparkles size={15} />Customize with AI</Link><Link to={`/itineraries/${item.slug}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-500 text-white" aria-label={`View ${item.itinerary.title}`}><ArrowRight size={18} /></Link></div></div></article>; })}</div> : <div className="mt-10"><EmptyState title="No curated itineraries are published" /></div>}</div></main>;
}
