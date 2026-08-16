import { Building2, Compass, LocateFixed, MapPin, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ApiError } from "@/services/http";
import { travelApi, type NearbyResult } from "@/services/travelApi";
import type { PublicBootstrap } from "@/services/publicContentApi";

type NearbyTab = "places" | "attractions" | "hotels";

const tabs = [
  { key: "places", label: "Places", icon: Compass },
  { key: "attractions", label: "Attractions", icon: Sparkles },
  { key: "hotels", label: "Hotels", icon: Building2 },
] as const;

export function NearbyDiscovery({ content }: { content: PublicBootstrap["home"]["nearby"] }) {
  const [tab, setTab] = useState<NearbyTab>("places");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<NearbyResult | null>(null);
  const [locationLabel, setLocationLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (options: Parameters<typeof travelApi.nearby>[0], label: string) => {
    setLoading(true);
    setError("");
    try {
      setResult(await travelApi.nearby({ ...options, radius: 7000, limit: 6 }));
      setLocationLabel(label);
    } catch (requestError) {
      setResult(null);
      setError(requestError instanceof ApiError ? requestError.message : "Nearby discovery is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("This browser does not provide location access. Enter a city instead.");
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => { void load({ latitude: position.coords.latitude, longitude: position.coords.longitude }, "Your current area"); },
      () => { setLoading(false); setError("Location access was not available. Enter a city instead."); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const nearbyPlaces = tab === "places" ? result?.places ?? [] : result?.attractions ?? [];
  const hasActiveResults = tab === "hotels" ? Boolean(result?.hotels.length) : nearbyPlaces.length > 0;
  return <section className="section-space bg-[#111] text-white"><div className="site-container"><SectionHeading eyebrow={content.eyebrow} title={content.title} copy={content.description} light />
    <div className="grid gap-4 rounded-[28px] border border-white/12 bg-white/6 p-4 sm:p-5 lg:grid-cols-[auto_1fr]"><button type="button" onClick={useCurrentLocation} disabled={loading} className="btn btn-primary justify-center"><LocateFixed size={18} />Use my location</button><form onSubmit={(event) => { event.preventDefault(); if (query.trim().length >= 2) void load({ query: query.trim() }, query.trim()); }} className="flex min-w-0 gap-2 rounded-2xl bg-white p-2 text-[#111]"><label className="flex min-w-0 flex-1 items-center gap-3 px-3"><MapPin size={18} className="shrink-0 text-orange-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Or enter a city or neighbourhood" className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" aria-label="Nearby location" /></label><button type="submit" disabled={loading || query.trim().length < 2} className="grid h-11 w-11 place-items-center rounded-xl bg-[#111] text-white disabled:opacity-40" aria-label="Explore this location"><Search size={18} /></button></form></div>
    {locationLabel && <p className="mt-5 flex items-center gap-2 text-sm font-bold text-white/65"><MapPin size={15} className="text-orange-400" />Showing live results around {locationLabel}</p>}
    <div className="mt-7 flex gap-2 overflow-x-auto" role="tablist" aria-label="Nearby result type">{tabs.map(({ key, label, icon: Icon }) => <button type="button" role="tab" aria-selected={tab === key} key={key} onClick={() => setTab(key)} className={`chip !border-white/15 ${tab === key ? "active" : "!bg-white/8 !text-white"}`}><Icon size={15} />{label}</button>)}</div>
    <div className="mt-7 text-[#111]">{loading ? <CardSkeleton count={6} /> : error ? <div className="rounded-[24px] bg-white p-6"><EmptyState title="We could not load nearby results" message={error} /></div> : !result ? <div className="grid min-h-64 place-items-center rounded-[28px] border border-dashed border-white/20 bg-white/5 p-8 text-center text-white"><div><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-500/15 text-orange-400"><LocateFixed size={24} /></span><h3 className="font-display mt-5 text-2xl font-bold">Choose where “nearby” starts.</h3><p className="mt-2 max-w-lg text-sm leading-6 text-white/55">Your location is requested only when you press the button. You can always search by city instead.</p></div></div> : hasActiveResults ? tab === "hotels" ? <div className="grid gap-5 lg:grid-cols-2">{result.hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}</div> : <div className="grid-3">{nearbyPlaces.map((place) => <ExperienceCard key={place.id} experience={place} />)}</div> : <div className="rounded-[24px] bg-white p-6"><EmptyState title={`No nearby ${tab} found`} message="Try a different city or a wider area." /></div>}</div>
  </div></section>;
}
