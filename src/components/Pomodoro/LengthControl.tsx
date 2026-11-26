const BTN = "size-6 rounded-full border-2 border-primary bg-[ButtonFace] text-primary";

type LengthControlProps = {
  label: string;
  minutes: number;
  onChange: (delta: number) => void;
};

export default function LengthControl({ label, minutes, onChange }: LengthControlProps) {
  return (
    <div className="text-center">
      <p>{label}</p>
      <div className="flex items-center">
        <button type="button" className={BTN} aria-label={`Decrease ${label}`} onClick={() => onChange(-1)}>
          -
        </button>
        <p className="mx-1 text-2xl" aria-label={`${label} minutes`}>{minutes}</p>
        <button type="button" className={BTN} aria-label={`Increase ${label}`} onClick={() => onChange(1)}>
          +
        </button>
      </div>
    </div>
  );
}
