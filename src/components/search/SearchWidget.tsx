import { CalendarDays, Car, Hotel, MapPin, Plane, Search, Sparkles, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { SearchParams } from "@/types";
import { useAppStore } from "@/store/useAppStore";

const tabs = [{ name: "Flights", icon: Plane }, { name: "Hotels", icon: Hotel }, { name: "Experiences", icon: Sparkles }, { name: "Cars", icon: Car }] as const;
const locations = ["Mumbai", "Delhi", "Bengaluru", "Kyoto", "Paris", "Amalfi Coast", "Cape Town", "Santorini", "New York", "Ubud"];

export function SearchWidget({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const addRecentSearch = useAppStore((state) => state.addRecentSearch);
  const [activeTab, setActiveTab] = useState<SearchParams["type"]>("Flights");
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [form, setForm] = useState({ origin: "Mumbai", destination: "Kyoto", startDate: today, endDate: "2026-10-18", travellers: 2 });
  const update = (key: keyof typeof form, value: string | number) => setForm((current) => ({ ...current, [key]: value }));
  const search = () => {
    const params: SearchParams = { type: activeTab, ...form };
    addRecentSearch(params);
    const query = new URLSearchParams({ type: activeTab, origin: form.origin, destination: form.destination, startDate: form.startDate, endDate: form.endDate, travellers: String(form.travellers) });
    navigate(`/search?${query.toString()}`);
  };
  return <div className={`rounded-[26px] border border-white/55 bg-white p-2 shadow-[0_24px_80px_rgba(20,20,20,.2)] ${compact ? "border-[#ececec] shadow-lg" : ""}`}>
    <div className="flex gap-1 overflow-x-auto border-b border-[#eee] px-2 pt-1" role="tablist" aria-label="Search type">{tabs.map(({ name, icon: Icon }) => <button role="tab" aria-selected={activeTab === name} key={name} onClick={() => setActiveTab(name)} className={`flex min-w-max items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${activeTab === name ? "border-orange-500 text-orange-600" : "border-transparent text-[#777] hover:text-[#111]"}`}><Icon size={17} />{name}</button>)}</div>
    <div className="grid gap-1 p-2 md:grid-cols-[1fr_1fr_1.15fr_.7fr_auto]">
      <label className="group flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><MapPin size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">{activeTab === "Flights" || activeTab === "Cars" ? "From" : "Where"}</span><input list="explorex-locations" aria-label="Origin" value={form.origin} onChange={(event) => update("origin", event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" /></span></label>
      <label className="group flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><MapPin size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Destination</span><input list="explorex-locations" aria-label="Destination" value={form.destination} onChange={(event) => update("destination", event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" /></span></label>
      <label className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><CalendarDays size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Travel date</span><input type="date" min={today} aria-label="Travel date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" /></span></label>
      <label className="flex items-center gap-3 rounded-2xl px-3 py-3 hover:bg-[#fafafa]"><UsersRound size={19} className="shrink-0 text-orange-500" /><span className="min-w-0 flex-1"><span className="field-label !mb-1">Travellers</span><select aria-label="Travellers" value={form.travellers} onChange={(event) => update("travellers", Number(event.target.value))} className="w-full bg-transparent text-sm font-bold outline-none">{[1,2,3,4,5,6].map((value) => <option key={value}>{value}</option>)}</select></span></label>
      <button onClick={search} className="grid min-h-14 place-items-center rounded-2xl bg-orange-500 px-6 text-white transition hover:bg-orange-600" aria-label={`Search ${activeTab.toLowerCase()}`}><Search size={21} /></button>
    </div><datalist id="explorex-locations">{locations.map((location) => <option key={location} value={location} />)}</datalist>
  </div>;
}
