import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { travelApi } from "@/services/travelApi";
import type { Destination } from "@/types";
import { usePublicContent } from "@/contexts/PublicContentContext";

const perPage = 9;

export function DestinationsPage() {
  const featuredQueryKey = usePublicContent().content?.home.featuredDestinationQueries.join("|") || "";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [country, setCountry] = useState("All");
  const [budget, setBudget] = useState("All");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState(["All"]);
  const [budgets, setBudgets] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const result = query.trim()
          ? await travelApi.destinations({ query, limit: 20 })
          : await Promise.all(featuredQueryKey.split("|").filter(Boolean).map((featuredQuery) => travelApi.destinations({ query: featuredQuery, limit: 1 }))).then((pages) => ({
            items: [...new Map(pages.flatMap((item) => item.items).map((item) => [String(item.id), item])).values()],
            filters: {
              categories: [...new Set(pages.flatMap((item) => item.filters.categories))],
              budgets: [...new Set(pages.flatMap((item) => item.filters.budgets))],
              weather: [...new Set(pages.flatMap((item) => item.filters.weather))],
            },
          }));
        if (!active) return;
        setDestinations(result.items);
        setCategories(["All", ...result.filters.categories]);
        setBudgets(["All", ...result.filters.budgets]);
      } catch { if (active) setDestinations([]); }
      finally { if (active) setLoading(false); }
    }, 300);
    return () => { active = false; window.clearTimeout(timer); };
  }, [featuredQueryKey, query]);
  const countries = ["All", ...new Set(destinations.map((destination) => destination.country))];
  const filtered = useMemo(() => {
    const items = destinations.filter((destination) => {
      const searchMatch = `${destination.city} ${destination.country} ${destination.tagline}`.toLowerCase().includes(query.toLowerCase());
      return searchMatch && (category === "All" || destination.categories.includes(category)) && (country === "All" || destination.country === country) && (budget === "All" || destination.budget === budget);
    });
    return [...items].sort((a, b) => sort === "rating" ? b.rating - a.rating : b.reviews - a.reviews);
  }, [destinations, query, category, country, budget, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  const updateFilter = (setter: (value: string) => void, value: string) => { setter(value); setPage(1); };
  const reset = () => { setQuery(""); setCategory("All"); setCountry("All"); setBudget("All"); setPage(1); };
  return <main className="page-top pb-24"><div className="site-container"><div className="rounded-[34px] bg-[#fff7ed] px-6 py-14 text-center sm:px-10"><p className="eyebrow">Explore the world</p><h1 className="font-display mt-3 text-4xl font-extrabold tracking-[-.05em] sm:text-6xl">Find your somewhere.</h1><p className="section-copy mx-auto mt-4 max-w-2xl">From slow island mornings to electric city nights, discover places selected for the way you want to feel.</p><label className="mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-lg"><Search className="text-orange-500" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className="min-w-0 flex-1 outline-none" placeholder="Search a city, country or feeling…" aria-label="Search destinations" /></label></div>
      <div className="mt-9 flex gap-3 overflow-x-auto pb-2">{categories.map((item) => <button key={item} onClick={() => updateFilter(setCategory, item)} className={`chip ${category === item ? "active" : ""}`}>{item}</button>)}</div>
      <div className="mt-7 grid gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 md:grid-cols-[auto_1fr_1fr_1fr]"><span className="flex items-center gap-2 px-2 font-bold"><SlidersHorizontal size={18} className="text-orange-500" />Filters</span><select className="field !min-h-11" value={country} onChange={(event) => updateFilter(setCountry, event.target.value)} aria-label="Country"><option disabled>Country</option>{countries.map((item) => <option key={item}>{item}</option>)}</select><select className="field !min-h-11" value={budget} onChange={(event) => updateFilter(setBudget, event.target.value)} aria-label="Budget">{budgets.map((item) => <option key={item}>{item === "All" ? "Any budget" : item}</option>)}</select><select className="field !min-h-11" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort destinations"><option value="recommended">Recommended</option><option value="rating">Highest rated</option></select></div>
      <div className="mt-9 flex items-center justify-between"><p className="text-sm text-[#666]"><strong className="text-[#111]">{filtered.length}</strong> destinations</p><span className="flex items-center gap-2 text-xs font-bold text-[#888]"><Filter size={14} /> Curated matches</span></div>
      <div className="mt-5">{loading ? <CardSkeleton count={9} /> : visible.length ? <div className="grid-3">{visible.map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div> : <EmptyState title="No destinations match" onReset={reset} />}</div>
      {filtered.length > perPage && <Pagination page={Math.min(page, totalPages)} total={totalPages} onChange={(nextPage) => { setPage(nextPage); window.scrollTo({ top: 520, behavior: "smooth" }); }} />}
    </div></main>;
}
