export function CardSkeleton({ count = 6 }: { count?: number }) {
  return <div className="grid-3" aria-label="Loading results">{Array.from({ length: count }, (_, index) => <div key={index} className="card p-3"><div className="skeleton h-56 rounded-[18px]" /><div className="skeleton mt-5 h-5 w-2/3 rounded" /><div className="skeleton mt-3 h-4 w-5/6 rounded" /><div className="skeleton mt-5 h-10 rounded-xl" /></div>)}</div>;
}
