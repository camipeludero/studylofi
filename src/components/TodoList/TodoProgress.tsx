/** "n / total" bar. */
export default function TodoProgress({ done, total, label = "Tasks done" }: { done: number; total: number; label?: string }) {
  return (
    <>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="sunken h-2.5 flex-1 overflow-hidden border-2 border-primary bg-surface"
      >
        <div className="h-full bg-primary transition-[width]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
      <span className="tabular-nums">
        {done}/{total}
      </span>
    </>
  );
}
