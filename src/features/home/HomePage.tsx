import { motion } from "framer-motion";
import { ArrowRight, Bot, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HeroBanner } from "@/components/hero/HeroBanner";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Testimonials } from "@/components/common/Testimonials";
import { Newsletter } from "@/components/forms/Newsletter";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePublicContent } from "@/contexts/PublicContentContext";
import { publicContentApi, type CuratedItinerary } from "@/services/publicContentApi";
import { travelApi } from "@/services/travelApi";
import type { Destination } from "@/types";
import { formatCurrency } from "@/utils/format";
import { NearbyDiscovery } from "@/features/home/NearbyDiscovery";

export function HomePage() {
  const { content, loading: loadingContent, retry } = usePublicContent();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [itineraries, setItineraries] = useState<CuratedItinerary[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const destinationQueryKey = content?.home.featuredDestinationQueries.join("|") || "";
  useEffect(() => {
    if (!destinationQueryKey) return;
    let active = true;
    const destinationRequests = destinationQueryKey.split("|").map((query) => travelApi.destinations({ query, limit: 1 }));
    Promise.all([Promise.all(destinationRequests), publicContentApi.itineraries()])
      .then(([destinationPages, itineraryPage]) => {
        if (!active) return;
        const uniqueDestinations = [...new Map(destinationPages.flatMap((page) => page.items).map((item) => [String(item.id), item])).values()];
        setDestinations(uniqueDestinations); setItineraries(itineraryPage.items);
      })
      .catch(() => { if (active) { setDestinations([]); setItineraries([]); } })
      .finally(() => { if (active) setLoadingCatalog(false); });
    return () => { active = false; };
  }, [destinationQueryKey]);
  if (loadingContent) return <main className="min-h-screen bg-[#111]"><div className="site-container pt-48"><div className="skeleton h-20 max-w-3xl rounded-2xl" /><div className="skeleton mt-8 h-28 max-w-5xl rounded-2xl" /></div></main>;
  if (!content) return <main className="page-top site-container min-h-[70vh] py-20"><EmptyState title="Public content is unavailable" message="The catalog could not be loaded from the API." onReset={retry} /></main>;
  const home = content.home;
  return <main>
    <HeroBanner content={home.hero} />
    <section id="discover" className="section-space"><div className="site-container"><SectionHeading eyebrow={home.destinations.eyebrow} title={home.destinations.title} copy={home.destinations.description} link="/destinations" />{loadingCatalog ? <CardSkeleton count={8} /> : destinations.length ? <div className="grid-4">{destinations.map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div> : <EmptyState title="No destinations available" message="The live place provider did not return destinations." />}</div></section>
    <NearbyDiscovery content={home.nearby} />
    <section className="section-space"><div className="site-container"><div className="grid items-center gap-14 lg:grid-cols-2"><motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative min-h-[520px]"><div className="absolute left-0 top-0 h-[440px] w-[76%] overflow-hidden rounded-[32px]"><img src={home.planner.image} className="image-cover" alt={home.planner.title} /></div><div className="absolute bottom-0 right-0 w-[62%] rounded-[24px] border border-[#ececec] bg-white p-5 shadow-2xl"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-orange-100 text-orange-600"><Bot /></span><div><p className="font-display font-bold">{home.planner.previewTitle}</p><p className="text-xs text-[#777]">{home.planner.previewMeta}</p></div></div><div className="mt-4 space-y-3">{home.planner.previewItems.map((item, index) => <div key={item} className="flex items-center gap-3 text-sm"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#fafafa] text-xs font-bold text-orange-600">{index + 1}</span>{item}</div>)}</div></div></motion.div><div><p className="eyebrow">{home.planner.eyebrow}</p><h2 className="section-title">{home.planner.title}</h2><p className="section-copy mt-5">{home.planner.description}</p><div className="mt-7 space-y-4">{home.planner.benefits.map((item) => <div key={item} className="flex items-center gap-3 font-bold"><span className="grid h-7 w-7 place-items-center rounded-full bg-green-100 text-green-600"><Check size={15} /></span>{item}</div>)}</div><Link to={home.planner.cta.href} className="btn btn-primary mt-8">{home.planner.cta.label}<ArrowRight size={18} /></Link></div></div></div></section>
    <section className="section-space surface-section"><div className="site-container"><SectionHeading eyebrow={home.itineraries.eyebrow} title={home.itineraries.title} copy={home.itineraries.description} link="/itineraries" />{loadingCatalog ? <CardSkeleton count={3} /> : itineraries.length ? <div className="grid-3">{itineraries.slice(0, 3).map((card, index) => <motion.article whileHover={{ y: -6 }} key={card.slug} className="group relative h-[430px] overflow-hidden rounded-[28px]"><img src={card.image} className="image-cover transition duration-700 group-hover:scale-105" alt={card.itinerary.title} /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" /><span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold">{String(index + 1).padStart(2, "0")}</span><div className="absolute inset-x-0 bottom-0 p-6 text-white"><p className="text-sm text-white/70">{card.itinerary.durationDays} days · {card.tags.join(" · ")}</p><h3 className="font-display mt-2 text-2xl font-bold">{card.itinerary.title}</h3><div className="mt-4 flex items-center justify-between"><span className="text-sm">Estimated <strong>{formatCurrency(card.itinerary.estimatedPerPerson, card.itinerary.currency)}</strong></span><Link aria-label={`View ${card.itinerary.title}`} className="grid h-10 w-10 place-items-center rounded-full bg-orange-500" to={`/itineraries/${card.slug}`}><ArrowRight size={18} /></Link></div></div></motion.article>)}</div> : <EmptyState title="No curated itineraries available" message="Published routes will appear here." />}</div></section>
    <Testimonials items={content.testimonials} />
    <Newsletter />
  </main>;
}
