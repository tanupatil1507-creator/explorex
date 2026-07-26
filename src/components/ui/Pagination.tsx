import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  const pages = Array.from({ length: total }, (_, index) => index + 1);
  return <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
    <button className="icon-button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft size={18} /></button>
    {pages.map((item) => <button key={item} aria-current={item === page ? "page" : undefined} onClick={() => onChange(item)} className={`grid h-10 w-10 place-items-center rounded-full text-sm font-bold transition ${item === page ? "bg-orange-500 text-white" : "hover:bg-orange-50"}`}>{item}</button>)}
    <button className="icon-button" aria-label="Next page" disabled={page === total} onClick={() => onChange(page + 1)}><ChevronRight size={18} /></button>
  </nav>;
}
