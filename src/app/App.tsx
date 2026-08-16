import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { Toast } from "@/components/ui/Toast";
import { useAppStore } from "@/store/useAppStore";
import { AppErrorBoundary } from "@/components/common/AppErrorBoundary";
import { userApi } from "@/services/userApi";
import { PublicContentProvider } from "@/contexts/PublicContentContext";

export default function App() {
  const theme = useAppStore((state) => state.theme);
  const hydrateAccount = useAppStore((state) => state.hydrateAccount);
  const clearAccount = useAppStore((state) => state.clearAccount);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    let active = true;
    Promise.all([userApi.me(), userApi.favorites(), userApi.trips(), userApi.searches(), userApi.bookings()])
      .then(([user, favorites, trips, searches, bookings]) => { if (active) hydrateAccount(user, favorites.items, trips.items, searches.items, bookings.items); })
      .catch(() => { if (active) clearAccount(); });
    return () => { active = false; };
  }, [clearAccount, hydrateAccount]);
  return <AppErrorBoundary><PublicContentProvider><BrowserRouter><AppRoutes /><Toast /></BrowserRouter></PublicContentProvider></AppErrorBoundary>;
}
