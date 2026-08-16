import { Send } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { usePublicContent } from "@/contexts/PublicContentContext";

export function Footer() {
  const site = usePublicContent().content?.site;
  if (!site) return null;
  return <footer className="bg-[#111] text-white"><div className="site-container py-16"><div className="grid gap-12 md:grid-cols-[1.3fr_2fr]"><div><Logo light /><p className="mt-6 max-w-sm text-sm leading-7 text-white/60">{site.tagline}</p></div><div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{site.footerGroups.map((group) => <div key={group.title}><h3 className="font-bold">{group.title}</h3><ul className="mt-5 space-y-3">{group.links.map((item) => <li key={`${group.title}-${item.href}`}><Link to={item.href} className="text-sm text-white/58 transition hover:text-white">{item.label}</Link></li>)}</ul></div>)}</div></div><div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between"><span>{site.copyright}</span><a href={`mailto:${site.contactEmail}`} className="flex items-center gap-2 transition hover:text-white"><Send size={13} />{site.contactEmail}</a></div></div></footer>;
}
