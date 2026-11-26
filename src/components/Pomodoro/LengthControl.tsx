type LengthControlProps = {
  label: string;
  minutes: number;
  onChange: (delta: number) => void;
};

export default function LengthControl({ label, minutes, onChange }: LengthControlProps) {
  return (
    <div className="pomodoro-controlls">
      <p>{label}</p>
      <div className="time-ctrl">
        <button type="button" className="pomodoro-btn" aria-label={`Decrease ${label}`} onClick={() => onChange(-1)}>
          -
        </button>
        <p aria-label={`${label} minutes`}>{minutes}</p>
        <button type="button" className="pomodoro-btn" aria-label={`Increase ${label}`} onClick={() => onChange(1)}>
          +
        </button>
      </div>
    </div>
  );
}
