import { Compass, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export function EmptyState({ title = "Nothing here yet", message = "Try changing your filters or start a new search.", onReset }: { title?: string; message?: string; onReset?: () => void }) {
  return <div className="rounded-[28px] border border-dashed border-[#ddd] bg-[#fafafa] px-6 py-16 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-orange-600"><Compass /></div><h3 className="font-display mt-5 text-xl font-bold">{title}</h3><p className="mx-auto mt-2 max-w-md text-[#666]">{message}</p>{onReset && <Button variant="secondary" className="mt-6" onClick={onReset}><RefreshCw size={17} /> Reset filters</Button>}</div>;
}
