/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { publicContentApi, type PublicBootstrap } from "@/services/publicContentApi";

type PublicContentState = {
  content: PublicBootstrap | null;
  loading: boolean;
  retry: () => void;
};

const PublicContentContext = createContext<PublicContentState | null>(null);

export function PublicContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PublicBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    publicContentApi.bootstrap()
      .then((result) => { if (active) setContent(result); })
      .catch(() => { if (active) setContent(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  const value = useMemo(() => ({ content, loading, retry: () => { setLoading(true); setRevision((value) => value + 1); } }), [content, loading]);
  return <PublicContentContext.Provider value={value}>{children}</PublicContentContext.Provider>;
}

export function usePublicContent() {
  const value = useContext(PublicContentContext);
  if (!value) throw new Error("usePublicContent must be used inside PublicContentProvider");
  return value;
}
