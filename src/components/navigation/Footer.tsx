import { Facebook, Instagram, Linkedin, Send, Youtube } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { useAppStore } from "@/store/useAppStore";

const footerLinks = {
  Explore: [["Destinations", "/destinations"], ["Experiences", "/experiences"], ["AI Planner", "/planner"], ["Travel Journal", "/blog"]],
  Company: [["About us", "/about"], ["Careers", "/about"], ["Responsible travel", "/about"], ["Contact", "/about"]],
  Support: [["Help centre", "/about"], ["Manage bookings", "/bookings"], ["Privacy", "/about"], ["Terms", "/about"]],
};

export function Footer() {
  const showToast = useAppStore((state) => state.showToast);
  const socialNetworks = [[Instagram, "Instagram"], [Facebook, "Facebook"], [Youtube, "YouTube"], [Linkedin, "LinkedIn"]] as const;
  return <footer className="bg-[#111] text-white"><div className="site-container py-16"><div className="grid gap-12 md:grid-cols-[1.3fr_2fr]"><div><Logo light /><p className="mt-6 max-w-sm text-sm leading-7 text-white/60">Remarkable journeys, intelligently planned. Travel with more curiosity and less friction.</p><div className="mt-6 flex gap-2">{socialNetworks.map(([Icon, label]) => <button type="button" aria-label={label} key={label} onClick={() => showToast(`${label} preview`, "Social channels are not connected in this local demo.")} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-orange-500 hover:text-orange-400"><Icon size={17} /></button>)}</div></div><div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{Object.entries(footerLinks).map(([group, items]) => <div key={group}><h3 className="font-bold">{group}</h3><ul className="mt-5 space-y-3">{items.map(([label, href]) => <li key={label}><Link to={href} className="text-sm text-white/58 transition hover:text-white">{label}</Link></li>)}</ul></div>)}</div></div><div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between"><span>© 2026 ExploreX Travel Co. Made for the curious.</span><a href="mailto:hello@explorex.travel" className="flex items-center gap-2 transition hover:text-white"><Send size={13} /> hello@explorex.travel</a></div></div></footer>;
}
