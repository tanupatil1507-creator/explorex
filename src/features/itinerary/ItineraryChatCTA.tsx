import { Bot, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function ItineraryChatCTA({
  initialPrompt,
  title = "Build this trip with AI",
  copy = "Tell ExploreX what you want to change. Your prompt opens in the planner and starts generating immediately.",
}: {
  initialPrompt: string;
  title?: string;
  copy?: string;
}) {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState(initialPrompt);
  const submit = () => {
    const value = prompt.trim();
    if (value.length < 10) return;
    navigate(`/planner?prompt=${encodeURIComponent(value)}&auto=1`);
  };
  return <section className="overflow-hidden rounded-[24px] border border-orange-200 bg-[#fffaf5]"><div className="flex items-center gap-3 border-b border-orange-100 px-5 py-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-orange-500 text-white"><Bot size={19} /></span><div><p className="flex items-center gap-1 text-xs font-bold uppercase tracking-[.12em] text-orange-600"><Sparkles size={13} />ExploreX AI</p><h3 className="font-display font-bold">{title}</h3></div></div><div className="p-4"><p className="text-sm leading-6 text-[#666]">{copy}</p><form onSubmit={(event) => { event.preventDefault(); submit(); }} className="mt-4 rounded-2xl border border-[#e7e2dc] bg-white p-2"><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={4} minLength={10} className="w-full resize-none p-2 text-sm leading-6 outline-none" aria-label="Trip prompt" /><button type="submit" disabled={prompt.trim().length < 10} className="btn btn-primary mt-2 w-full justify-center"><Send size={16} />Generate itinerary</button></form></div></section>;
}
