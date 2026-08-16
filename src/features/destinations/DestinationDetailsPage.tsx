import { ArrowRight, MapPin, Route, Share2, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { Rating } from "@/components/common/Rating";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import { travelApi } from "@/services/travelApi";
import type { Destination, Experience, Hotel as HotelType } from "@/types";
import { publicContentApi, type CuratedItinerary } from "@/services/publicContentApi";

export function DestinationDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [localHotels, setLocalHotels] = useState<HotelType[]>([]);
  const [availableExperiences, setAvailableExperiences] = useState<Experience[]>([]);
  const [relatedItineraries, setRelatedItineraries] = useState<CuratedItinerary[]>([]);
  const [loading, setLoading] = useState(Boolean(slug));
  const showToast = useAppStore((state) => state.showToast);
  useEffect(() => {
    if (!slug) return;
    let active = true;
    travelApi.destination(slug).then(async (item) => {
      if (!active) return;
      setDestination(item);
      const [hotelPage, experiencePage, itineraryPage] = await Promise.all([
        travelApi.hotels({ location: item.city, limit: 4 }),
        travelApi.experiences({ location: item.city, limit: 6 }),
        publicContentApi.itineraries(),
      ]);
      if (active) {
        const city = item.city.toLowerCase();
        setLocalHotels(hotelPage.items);
        setAvailableExperiences(experiencePage.items);
        setRelatedItineraries(itineraryPage.items.filter((entry) => `${entry.itinerary.title} ${entry.itinerary.route} ${entry.itinerary.summary}`.toLowerCase().includes(city)).slice(0, 3));
      }
    }).catch(() => { if (active) setDestination(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  const shareDestination = async () => {
    try { await navigator.clipboard.writeText(window.location.href); showToast("Destination link copied", "The current ExploreX place URL is ready to share."); }
    catch { showToast("Destination URL", window.location.href); }
  };
  if (loading) return <main className="page-top site-container py-24"><div className="skeleton h-[580px] rounded-[30px]" /></main>;
  if (!destination) return <main className="page-top site-container py-24"><h1 className="section-title">Destination not found.</h1><Button className="mt-6" onClick={() => navigate("/destinations")}>Back to destinations</Button></main>;
  const gallery = [destination.image, ...destination.gallery].filter(Boolean);
  const tripPrompt = `Plan a 5-day trip to ${destination.city}, ${destination.country}. Include a balanced daily pace, local highlights, practical transport, hotel-area suggestions, and conservative per-person budget estimates.`;
  return <main className="page-top pb-24"><div className="site-container"><div className="flex flex-col gap-4 pb-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">{destination.region}</p><h1 className="font-display mt-2 text-5xl font-extrabold tracking-[-.055em] sm:text-7xl">{destination.city}</h1><p className="mt-3 flex items-center gap-2 text-[#666]"><MapPin size={17} className="text-orange-500" />{destination.country}{destination.rating > 0 && <> · <Rating value={destination.rating} reviews={destination.reviews} /></>}</p></div><div className="flex gap-2"><Button variant="secondary" onClick={shareDestination}><Share2 size={17} />Share</Button><Link to={`/planner?prompt=${encodeURIComponent(tripPrompt)}&auto=1`} className="btn btn-primary"><Sparkles size={17} />Create a trip</Link></div></div>
    {gallery.length > 0 && <div className="grid h-[580px] gap-3 overflow-hidden rounded-[30px] lg:grid-cols-[1.65fr_1fr]"><img src={gallery[0]} className="image-cover min-h-0" alt={`View of ${destination.city}`} /><div className="grid min-h-0 grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-2"><img src={gallery[1] || gallery[0]} className="image-cover min-h-0" alt="Local landscape" /><img src={gallery[2] || gallery[0]} className="image-cover min-h-0" alt="Local detail" /></div></div>}
    <section className="grid gap-12 py-16 lg:grid-cols-[1fr_360px]"><div><p className="eyebrow">Place overview</p><h2 className="section-title !text-4xl">{destination.tagline}</h2><p className="section-copy mt-6 text-lg">{destination.description}</p></div><aside className="h-fit rounded-[26px] border border-[#ececec] bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.12em] text-[#999]">Google place categories</p><div className="mt-4 flex flex-wrap gap-2">{destination.categories.map((category) => <span key={category} className="chip">{category}</span>)}</div>{destination.rating > 0 && <p className="mt-6 flex items-center gap-2 text-sm text-[#666]"><Star size={16} className="text-orange-500" />Ratings and review counts come from the live place record.</p>}</aside></section>
    <section className="mb-20 rounded-[30px] bg-[#fff7ed] p-6 sm:p-9"><div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Destination to itinerary</p><h2 className="section-title !text-4xl">Build a route around {destination.city}.</h2><p className="section-copy mt-3">Start with a published route when one matches, or send a destination-specific prompt straight to the AI planner.</p></div><Link to={`/planner?prompt=${encodeURIComponent(tripPrompt)}&auto=1`} className="btn btn-primary shrink-0"><Sparkles size={17} />Generate my route</Link></div>{relatedItineraries.length > 0 ? <div className="grid-3 mt-7">{relatedItineraries.map((entry) => <Link key={entry.slug} to={`/itineraries/${entry.slug}`} className="rounded-[22px] border border-orange-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"><Route size={18} className="text-orange-500" /><h3 className="font-display mt-4 text-xl font-bold">{entry.itinerary.title}</h3><p className="mt-2 text-sm leading-6 text-[#666]">{entry.itinerary.route}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-orange-600">View itinerary <ArrowRight size={15} /></span></Link>)}</div> : <Link to="/itineraries" className="mt-6 inline-flex items-center gap-2 font-bold text-orange-600">Browse all curated itineraries <ArrowRight size={17} /></Link>}</section>
    {localHotels.length > 0 && <section><p className="eyebrow">Places to stay</p><h2 className="section-title !text-4xl">Hotels in {destination.city}</h2><p className="section-copy mt-3">ExploreX lists place records for discovery. Confirm rates and availability directly with the property.</p><div className="mt-8 grid gap-5 lg:grid-cols-2">{localHotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}</div></section>}
    {availableExperiences.length > 0 && <section className="pt-20"><p className="eyebrow">Things to do</p><h2 className="section-title !text-4xl">Explore {destination.city}</h2><p className="section-copy mt-3">These attractions are returned by the live place provider and can be saved to your account.</p><div className="grid-3 mt-8">{availableExperiences.map((experience) => <ExperienceCard key={experience.id} experience={experience} />)}</div></section>}
  </div></main>;
}
