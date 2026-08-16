import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { travelApi } from "@/services/travelApi";
import type { Experience } from "@/types";

export function ExperiencesPage() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      travelApi.experiences({ query, limit: 20 }).then((result) => {
        if (!active) return;
        setExperiences(result.items); setCategories(["All", ...result.categories]);
      }).catch(() => { if (active) setExperiences([]); }).finally(() => { if (active) setLoading(false); });
    }, 300);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query]);
  const filtered = useMemo(() => [...experiences].filter((item) => category === "All" || item.category === category).sort((a, b) => sort === "rating" ? b.rating - a.rating : b.reviews - a.reviews), [experiences, category, sort]);
  const visible = filtered.slice((page - 1) * 12, page * 12);
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const reset = () => { setCategory("All"); setQuery(""); setPage(1); };
  return <main className="page-top pb-24"><div className="site-container"><div className="grid items-center gap-10 overflow-hidden rounded-[34px] bg-[#111] px-6 py-12 text-white sm:px-12 lg:grid-cols-[1fr_.8fr]"><div><p className="eyebrow">Live place discovery</p><h1 className="font-display mt-3 text-5xl font-extrabold tracking-[-.055em] sm:text-6xl">Find things worth doing.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-white/66">Explore attractions returned by the configured place provider. Save interesting options to your account; availability must be confirmed with the venue.</p></div><label className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-[#111]"><Search className="text-orange-500" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className="min-w-0 flex-1 outline-none" placeholder="Search experiences or places" aria-label="Search experiences" /></label></div><div className="mt-8 flex items-center justify-between gap-4"><div className="flex gap-3 overflow-x-auto pb-2">{categories.map((item) => <button key={item} onClick={() => { setCategory(item); setPage(1); }} className={`chip ${category === item ? "active" : ""}`}>{item}</button>)}</div><select className="field !min-h-10 !w-auto" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="rating">Rating</option></select></div><div className="mt-7">{loading ? <CardSkeleton count={9} /> : visible.length ? <div className="grid-3">{visible.map((experience) => <ExperienceCard key={experience.id} experience={experience} />)}</div> : <EmptyState onReset={reset} />}</div>{filtered.length > 12 && <Pagination page={page} total={pages} onChange={setPage} />}</div></main>;
}
