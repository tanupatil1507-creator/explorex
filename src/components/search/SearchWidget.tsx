import { CalendarDays, Hotel, MapPin, Search, Sparkles, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { travelApi } from "@/services/travelApi";
import type { SearchParams } from "@/types";

const tabs = [{ name: "Hotels", icon: Hotel }, { name: "Experiences", icon: Sparkles }] as const;
export function SearchWidget({ compact = false }: { compact?: boolean }) {
  const [activeTab, setActiveTab] = useState<SearchParams["type"]>("Hotels");
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const defaultEndDate = useMemo(() => { const date = new Date(); date.setDate(date.getDate() + 7); return date.toISOString().slice(0, 10); }, []);
  const [form, setForm] = useState({ origin: "", destination: "", startDate: today, endDate: defaultEndDate, travellers: 1 });
  const [locations, setLocations] = useState<string[]>([]);
  const update = (key: keyof typeof form, value: string | number) => setForm((current) => ({ ...current, [key]: value }));
  const locationQuery = form.destination.trim();
  useEffect(() => {
    if (locationQuery.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      travelApi.locations(locationQuery).then((items) => {
        if (active) setLocations(items.map((item) => item.label));
      }).catch(() => { if (active) setLocations([]); });
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [locationQuery]);
  const visibleLocations = locationQuery.length >= 2 ? locations : [];
  const searchUrl = useMemo(() => {
    const query = new URLSearchParams({ type: activeTab, origin: form.origin, destination: form.destination, startDate: form.startDate, endDate: form.endDate, travellers: String(form.travellers) });
    return `/search?${query.toString()}`;
  }, [activeTab, form]);
  return <div className={`rounded-[26px] border border-white/55 bg-white p-2 text-[#111] shadow-[0_24px_80px_rgba(20,20,20,.2)] ${compact ? "border-[#ececec] shadow-lg" : ""}`}>
    <div className="flex gap-1 overflow-x-auto border-b border-[#eee] px-2 pt-1" role="tablist" aria-label="Search type">{tabs.map(({ name, icon: Icon }) => <button role="tab" aria-selected={activeTab === name} key={name} onClick={() => setActiveTab(name)} className={`flex min-w-max items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${activeTab === name ? "border-orange-500 text-orange-600" : "border-transparent text-[#777] hover:text-[#111]"}`}><Icon size={17} />{name}</button>)}</div>
    <form onSubmit={(event) => { event.preventDefault(); window.location.assign(searchUrl); }} className="grid gap-1 p-2 md:grid-cols-[1.5fr_1.15fr_.7fr_auto]">
      <label className="group flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><MapPin size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Destination</span><input list="explorex-locations" aria-label="Destination" value={form.destination} onChange={(event) => update("destination", event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" /></span></label>
      <label className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><CalendarDays size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Travel date</span><input type="date" min={today} aria-label="Travel date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" /></span></label>
      <label className="flex items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><UsersRound size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Travellers</span><select aria-label="Travellers" value={form.travellers} onChange={(event) => update("travellers", Number(event.target.value))} className="w-full bg-transparent text-sm font-bold outline-none">{[1,2,3,4,5,6].map((value) => <option key={value}>{value}</option>)}</select></span></label>
      <button type="submit" disabled={!form.destination.trim()} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45" aria-label={`Search ${activeTab.toLowerCase()}`}><Search size={21} /><span>Search</span></button>
    </form><datalist id="explorex-locations">{visibleLocations.map((location) => <option key={location} value={location} />)}</datalist>
  </div>;
}
