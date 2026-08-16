import { Clock3, Heart, LogOut, Map, MoonStar, Settings2, UserRound } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";

export function ProfilePage() {
  const navigate = useNavigate();
  const user = useAppStore((state) => state.user);
  const authReady = useAppStore((state) => state.authReady);
  const logout = useAppStore((state) => state.logout);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const recent = useAppStore((state) => state.recentSearches);
  const savedTrips = useAppStore((state) => state.savedTrips);
  const savedTripItems = useAppStore((state) => state.savedTripItems);
  const favoriteCount = useAppStore((state) => state.destinationFavourites.length + state.experienceFavourites.length + state.hotelFavourites.length);

  if (!authReady) return <main className="page-top site-container py-24"><p className="eyebrow">Loading account</p><h1 className="section-title mt-3">Restoring your ExploreX profile…</h1></main>;
  if (!user) return <Navigate to="/login" replace />;
  const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return <main className="page-top pb-24"><div className="site-container"><div className="grid gap-8 lg:grid-cols-[300px_1fr]">
    <aside>
      <div className="rounded-[28px] bg-[#111] p-6 text-center text-white">
        {user.avatar ? <img src={user.avatar} className="mx-auto h-24 w-24 rounded-full border-4 border-white/15 object-cover" alt={user.name} /> : <span className="mx-auto grid h-24 w-24 place-items-center rounded-full border-4 border-white/15 bg-orange-500 text-2xl font-bold">{initials}</span>}
        <h1 className="font-display mt-4 text-2xl font-bold">{user.name}</h1><p className="mt-1 text-sm text-white/55">{user.email}</p>
      </div>
      <nav className="mt-4 overflow-hidden rounded-2xl border border-[#ececec]">
        <button className="flex w-full items-center gap-3 border-b border-[#eee] bg-orange-50 px-4 py-4 text-left text-sm font-bold text-orange-600"><UserRound size={17} />Personal details</button>
        <button onClick={() => navigate("/wishlist")} className="flex w-full items-center gap-3 px-4 py-4 text-left text-sm font-bold hover:bg-[#fafafa]"><Heart size={17} />Wishlist <span className="ml-auto text-[#999]">{favoriteCount}</span></button>
      </nav>
      <Button variant="secondary" className="mt-4 w-full" onClick={async () => { await logout(); navigate("/"); }}><LogOut size={17} />Log out</Button>
    </aside>
    <div className="space-y-7">
      <section className="rounded-[28px] border border-[#ececec] p-6 sm:p-8">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Travel preferences</p><h2 className="font-display mt-2 text-2xl font-bold">Make recommendations yours</h2></div><Settings2 className="text-orange-500" /></div>
        <p className="mt-5 text-[#666]">You have not set any travel preferences yet. Preference editing will be stored with your account when that API is enabled.</p>
      </section>
      <section className="rounded-[28px] border border-[#ececec] p-6 sm:p-8">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Saved trips</p><h2 className="font-display mt-2 text-2xl font-bold">Plans in progress</h2></div><Map className="text-orange-500" /></div>
        {savedTrips.length ? <div className="mt-6 space-y-3">{savedTripItems.map((trip) => <div key={trip.id} className="rounded-2xl bg-[#fff7ed] p-5"><p className="font-display text-lg font-bold">{trip.title}</p><p className="mt-1 text-sm text-[#666]">{trip.durationDays} days · {trip.route}</p></div>)}</div> : <p className="mt-6 text-[#666]">No saved trips yet. Generate a plan to start one.</p>}
      </section>
      <section className="rounded-[28px] border border-[#ececec] p-6 sm:p-8">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Recent activity</p><h2 className="font-display mt-2 text-2xl font-bold">Recent searches</h2></div><Clock3 className="text-orange-500" /></div>
        <div className="mt-5 divide-y divide-[#eee]">{recent.length ? recent.map((item, index) => <button key={`${item.destination}-${index}`} onClick={() => navigate(`/search?type=${item.type}&origin=${item.origin}&destination=${item.destination}&startDate=${item.startDate}&travellers=${item.travellers}`)} className="flex w-full items-center justify-between py-4 text-left"><div><p className="font-bold">{item.destination || "Everywhere"}</p><p className="text-xs text-[#777]">{item.type} · {item.travellers} travellers</p></div></button>) : <p className="py-5 text-[#666]">No searches yet.</p>}</div>
      </section>
      <section className="rounded-[28px] border border-[#ececec] p-6 sm:p-8"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><MoonStar className="text-orange-500" /><div><h2 className="font-display text-xl font-bold">Warm display</h2><p className="text-sm text-[#666]">This device-only appearance preference is safe to keep locally.</p></div></div><button role="switch" aria-checked={theme === "warm"} onClick={() => setTheme(theme === "warm" ? "light" : "warm")} className={`relative h-7 w-12 rounded-full transition ${theme === "warm" ? "bg-orange-500" : "bg-[#ddd]"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${theme === "warm" ? "left-6" : "left-1"}`} /></button></div></section>
    </div>
  </div></div></main>;
}
