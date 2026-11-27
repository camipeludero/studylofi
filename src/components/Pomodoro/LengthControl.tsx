const BTN =
  "bevel-btn flex size-[clamp(1.375rem,5cqmin,3.5rem)] items-center justify-center border-2 border-primary bg-surface text-[clamp(0.875rem,3cqmin,2rem)] leading-none text-primary";

type LengthControlProps = {
  label: string;
  minutes: number;
  onChange: (delta: number) => void;
};

export default function LengthControl({ label, minutes, onChange }: LengthControlProps) {
  return (
    <div className="flex flex-col items-center">
      <p className="text-[clamp(0.875rem,3cqmin,1.75rem)]">{label}</p>
      <div className="flex items-center">
        <button type="button" className={BTN} aria-label={`Decrease ${label}`} onClick={() => onChange(-1)}>
          -
        </button>
        <p className="mx-2 min-w-[2ch] text-center text-[clamp(1.5rem,6cqmin,4rem)] tabular-nums" aria-label={`${label} minutes`}>
          {minutes}
        </p>
        <button type="button" className={BTN} aria-label={`Increase ${label}`} onClick={() => onChange(1)}>
          +
        </button>
      </div>
    </div>
  );
}
