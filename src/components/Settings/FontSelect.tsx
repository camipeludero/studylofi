import Select from "../Basic/Select";

export type FontOption = { value: string; label: string; family: string };

const ADD = "__add-custom";

type FontSelectProps = {
  options: FontOption[];
  value: string;
  onChange: (value: string) => void;
  /** "Custom font…" chosen: show the URL input */
  onAddCustom: () => void;
};

/** Font dropdown: every option in its own font, plus "Custom font…". */
export default function FontSelect({ options, value, onChange, onAddCustom }: FontSelectProps) {
  return (
    <Select
      label="Font"
      value={value}
      onChange={(v) => (v === ADD ? onAddCustom() : onChange(v))}
      options={[
        ...options.map((o) => ({ value: o.value, label: o.label, style: { fontFamily: o.family }, hint: "25:05" })),
        { value: ADD, label: "Custom font…", divider: true },
      ]}
    />
  );
}
