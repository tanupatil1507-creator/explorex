import { AnimatePresence, motion } from "framer-motion";
import { Bot, CalendarDays, Check, Download, ExternalLink, MapPin, Send, Sparkles, WalletCards } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/services/http";
import { travelApi, type PlannerResult } from "@/services/travelApi";
import { useAppStore } from "@/store/useAppStore";

type Message = { role: "assistant" | "user"; text: string };

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
}

export function PlannerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryPrompt = searchParams.get("prompt")?.trim() ?? "";
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: "Tell me where you want to go, your dates, budget, who is travelling, and the pace you enjoy." }]);
  const [input, setInput] = useState(queryPrompt);
  const [plan, setPlan] = useState<PlannerResult | null>(null);
  const [thinking, setThinking] = useState(false);
  const saveTrip = useAppStore((state) => state.saveTrip);
  const savedTrips = useAppStore((state) => state.savedTrips);
  const saved = !!plan && savedTrips.includes(plan.id);
  const autoStarted = useRef(false);

  const send = useCallback(async (providedPrompt?: string) => {
    const prompt = (providedPrompt ?? input).trim();
    if (prompt.length < 10 || thinking) return;
    setMessages((current) => [...current, { role: "user", text: prompt }]);
    setInput("");
    setThinking(true);
    try {
      const result = await travelApi.generatePlan(prompt);
      setPlan(result);
      setMessages((current) => [...current, { role: "assistant", text: result.summary }]);
    } catch (error) {
      setInput(prompt);
      const message = error instanceof ApiError ? error.message : "I could not generate that itinerary yet.";
      setMessages((current) => [...current, { role: "assistant", text: `${message} Your prompt is ready to retry.` }]);
    } finally {
      setThinking(false);
    }
  }, [input, thinking]);

  useEffect(() => {
    if (searchParams.get("auto") !== "1" || queryPrompt.length < 10 || autoStarted.current) return;
    autoStarted.current = true;
    const next = new URLSearchParams(searchParams);
    next.delete("auto");
    setSearchParams(next, { replace: true });
    void send(queryPrompt);
  }, [queryPrompt, searchParams, send, setSearchParams]);

  return <main className="page-top min-h-screen bg-[#f7f7f5] pb-16"><div className="site-container"><div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">ExploreX AI</p><h1 className="font-display mt-2 text-4xl font-extrabold tracking-[-.05em] sm:text-5xl">Let’s design your next chapter.</h1></div><div className="flex gap-2"><Button variant="secondary" disabled={!plan} onClick={() => window.print()}><Download size={17} /> Export PDF</Button><Button disabled={!plan || saved} onClick={() => { if (!plan) return; void saveTrip(plan); }}><Check size={17} />{saved ? "Saved" : "Save trip"}</Button></div></div>
    <div className="grid min-h-[720px] overflow-hidden rounded-[30px] border border-[#e7e7e7] bg-white shadow-xl lg:grid-cols-[360px_1fr]"><aside className="flex min-h-[650px] flex-col border-b border-[#eee] bg-[#fffaf5] lg:border-b-0 lg:border-r"><div className="border-b border-[#eee] p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-orange-500 text-white"><Bot /></span><div><h2 className="font-bold">ExploreX Planner</h2><p className="flex items-center gap-1 text-xs text-green-600"><span className="h-2 w-2 rounded-full bg-green-500" /> Research + private Llama</p></div></div></div><div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">{messages.map((message, index) => <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={`${message.role}-${index}`} className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-sm bg-[#111] text-white" : "rounded-bl-sm border border-[#eee] bg-white text-[#555]"}`}>{message.text}</motion.div>)}{thinking && <div className="w-fit rounded-2xl bg-white px-4 py-3 text-orange-500 shadow-sm"><span className="inline-flex gap-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:.12s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:.24s]" /></span></div>}</div><form onSubmit={(event) => { event.preventDefault(); void send(); }} className="border-t border-[#eee] p-4"><div className="flex items-end gap-2 rounded-2xl border border-[#e5e5e5] bg-white p-2"><textarea rows={3} minLength={10} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Example: Seven relaxed days in Kerala in February for two people under $2,000…" className="min-h-12 flex-1 resize-none bg-transparent p-2 text-sm outline-none" aria-label="Message your AI planner" /><button type="submit" disabled={thinking || input.trim().length < 10} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-500 text-white disabled:opacity-40" aria-label="Send message"><Send size={18} /></button></div></form></aside>
      <section className="min-w-0 p-5 sm:p-8"><AnimatePresence mode="wait">{plan ? <motion.div key={plan.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="flex flex-col gap-5 border-b border-[#eee] pb-7 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-orange-600"><Sparkles size={15} /> Generated itinerary</div><h2 className="font-display mt-3 text-3xl font-extrabold">{plan.title}</h2><p className="mt-2 flex items-center gap-2 text-sm text-[#666]"><CalendarDays size={16} /> {plan.durationDays} {plan.durationDays === 1 ? "day" : "days"} · {plan.route}</p></div><div className="rounded-2xl bg-orange-50 px-5 py-4"><p className="text-xs font-bold text-orange-700">Research-based estimate per person</p><p className="font-display mt-1 text-2xl font-extrabold">{money(plan.estimatedPerPerson, plan.currency)}</p></div></div><div className="grid gap-7 py-7 xl:grid-cols-[1fr_260px]"><div><h3 className="font-display text-xl font-bold">Day-by-day plan</h3><div className="mt-5 space-y-3">{plan.days.map((day) => <article key={day.day} className="rounded-2xl border border-[#eee] p-5"><div className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-100 font-bold text-orange-600">{day.day}</span><div><div className="flex flex-wrap items-center gap-x-3"><h4 className="font-display text-lg font-bold">{day.title}</h4><span className="flex items-center gap-1 text-xs text-[#777]"><MapPin size={13} />{day.place}</span></div><div className="mt-3 space-y-2">{day.activities.map((activity) => <div key={`${day.day}-${activity.time}-${activity.title}`} className="text-sm"><strong className="text-orange-600">{activity.time}</strong> · {activity.title}{activity.description && <p className="mt-1 text-xs leading-5 text-[#777]">{activity.description}</p>}</div>)}</div></div></div></article>)}</div></div><aside className="space-y-4"><div className="rounded-2xl bg-[#111] p-5 text-white"><WalletCards size={20} className="text-orange-400" /><p className="mt-3 font-bold">Budget estimate</p><p className="mt-1 text-xs text-white/50">Per person · {plan.currency}</p><div className="mt-4 space-y-2 text-xs text-white/65">{plan.budget.map((item) => <div className="flex justify-between gap-3" key={item.label}><span>{item.label}{item.unitCost != null && item.quantity != null && item.unit && <small className="mt-0.5 block text-[10px] text-white/40">{money(item.unitCost, plan.currency)} × {item.quantity} {item.unit}{item.quantity === 1 ? "" : "s"}</small>}</span><strong className="text-white">{money(item.amount, plan.currency)}</strong></div>)}</div></div>{plan.citations.length > 0 && <div className="rounded-2xl border border-[#eee] p-4"><p className="text-xs font-bold uppercase text-[#999]">Travel and price sources</p><div className="mt-3 space-y-3">{plan.citations.map((citation) => <a key={citation.url} href={citation.url} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-sm font-bold text-orange-600"><ExternalLink size={14} className="mt-1 shrink-0" />{citation.title}</a>)}</div></div>}<p className="px-1 text-xs leading-5 text-[#888]">The total is the sum of research-informed per-person line items, not live availability or a booking quote. Verify prices before purchasing.</p></aside></div></motion.div> : <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[620px] place-items-center text-center"><div><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-orange-50 text-orange-500"><Sparkles size={34} /></span><h2 className="font-display mt-6 text-3xl font-bold">Your trip will unfold here.</h2><p className="section-copy mx-auto mt-3 max-w-lg">Share a destination, dates, budget, travellers, and pace. Tavily gathers current place and price research, then the private Llama service turns it into a structured plan.</p></div></motion.div>}</AnimatePresence></section>
    </div>
  </div></main>;
}
