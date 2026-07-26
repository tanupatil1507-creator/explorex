import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { Toast } from "@/components/ui/Toast";
import { useAppStore } from "@/store/useAppStore";
import { AppErrorBoundary } from "@/components/common/AppErrorBoundary";

export default function App() {
  const theme = useAppStore((state) => state.theme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return <AppErrorBoundary><BrowserRouter><AppRoutes /><Toast /></BrowserRouter></AppErrorBoundary>;
}
