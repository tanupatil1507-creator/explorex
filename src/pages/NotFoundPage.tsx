import { Compass, Home, Search } from "lucide-react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return <main className="grid min-h-[85vh] place-items-center px-5 pt-24 text-center"><div><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-orange-100 text-orange-600"><Compass size={35} /></span><p className="eyebrow mt-6">Error 404</p><h1 className="font-display mt-3 text-5xl font-extrabold tracking-[-.05em]">This route took a detour.</h1><p className="section-copy mx-auto mt-4 max-w-lg">The page you’re looking for has moved, or perhaps it’s still out exploring.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link className="btn btn-primary" to="/"><Home size={17} />Back home</Link><Link className="btn btn-secondary" to="/destinations"><Search size={17} />Explore destinations</Link></div></div></main>;
}
