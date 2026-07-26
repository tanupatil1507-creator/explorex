import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { Toast } from "@/components/ui/Toast";
import { useAppStore } from "@/store/useAppStore";

export default function App() {
  const theme = useAppStore((state) => state.theme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return <BrowserRouter><AppRoutes /><Toast /></BrowserRouter>;
}
