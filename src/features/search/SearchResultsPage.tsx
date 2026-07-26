import { ArrowUpDown, SearchX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { FlightCard } from "@/components/cards/FlightCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { CarCard } from "@/components/cards/CarCard";
import { SearchWidget } from "@/components/search/SearchWidget";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { mockApi } from "@/services/mockApi";
import type { Car, Experience, Flight, Hotel, SearchParams } from "@/types";
import { useAppStore } from "@/store/useAppStore";

type Result = Car | Experience | Flight | Hotel;

export function SearchResultsPage() {
  const [params] = useSearchParams(); const [resultState, setResultState] = useState<{ key: string; results: Result[]; error: boolean }>({ key: "", results: [], error: false }); const [sort, setSort] = useState("recommended"); const showToast = useAppStore((state) => state.showToast); const addRecentSearch = useAppStore((state) => state.addRecentSearch);
  const queryKey = params.toString();
  const search = useMemo<SearchParams>(() => { const query = new URLSearchParams(queryKey); return { type: (query.get("type") || "Flights") as SearchParams["type"], origin: query.get("origin") || "Mumbai", destination: query.get("destination") || "Kyoto", startDate: query.get("startDate") || "2026-10-12", endDate: query.get("endDate") || "2026-10-18", travellers: Number(query.get("travellers") || 2) }; }, [queryKey]);
  const type = search.type; const loading = resultState.key !== queryKey; const error = !loading && resultState.error; const results = loading ? [] : resultState.results;
  useEffect(() => { addRecentSearch(search); }, [addRecentSearch, search]);
  useEffect(() => { let active = true; mockApi.search(search).then((data) => { if (active) setResultState({ key: queryKey, results: data as Result[], error: false }); }).catch(() => { if (active) setResultState({ key: queryKey, results: [], error: true }); }); return () => { active = false; }; }, [queryKey, search]);
  const sorted = [...results].sort((a, b) => sort === "price" ? ("price" in a ? a.price : 0) - ("price" in b ? b.price : 0) : sort === "rating" ? ("rating" in b ? b.rating : 0) - ("rating" in a ? a.rating : 0) : 0);
  const select = () => showToast("Selection saved", "Continue whenever you’re ready to complete your trip.");
  return <main className="page-top pb-24"><div className="site-container"><SearchWidget compact /><div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Search results</p><h1 className="font-display mt-2 text-4xl font-extrabold tracking-[-.045em]">{type} {search.destination && <>in <span className="text-orange-500">{search.destination}</span></>}</h1><p className="mt-3 text-sm text-[#666]">{search.startDate} · {search.travellers} travellers · {loading ? "Finding best matches…" : `${results.length} curated matches`}</p></div><label className="flex items-center gap-2 text-sm font-bold"><ArrowUpDown size={17} className="text-orange-500" /><select className="field !min-h-10 !w-auto" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="price">Lowest price</option><option value="rating">Best rated</option></select></label></div><div className="mt-8">{loading ? <CardSkeleton count={6} /> : error ? <div className="rounded-[28px] bg-red-50 p-12 text-center"><SearchX className="mx-auto text-red-500" /><h2 className="font-display mt-4 text-2xl font-bold">We couldn’t load these results.</h2><p className="mt-2 text-[#666]">Please try your search again.</p></div> : !sorted.length ? <EmptyState /> : type === "Flights" ? <div className="space-y-4">{(sorted as Flight[]).map((item) => <FlightCard key={item.id} flight={item} onSelect={select} />)}</div> : type === "Hotels" ? <div className="grid gap-5 lg:grid-cols-2">{(sorted as Hotel[]).map((item) => <HotelCard key={item.id} hotel={item} onBook={select} />)}</div> : type === "Experiences" ? <div className="grid-3">{(sorted as Experience[]).map((item) => <ExperienceCard key={item.id} experience={item} onBook={select} />)}</div> : <div className="grid-3">{(sorted as Car[]).map((item) => <CarCard key={item.id} car={item} onSelect={select} />)}</div>}</div></div></main>;
}
