import { useState, type FormEvent } from "react";
import { useAppearance } from "@/settings/AppearanceContext";
import { FONTS, type FontId } from "@/settings/fonts";
import FontSelect, { type FontOption } from "./FontSelect";

const LEGEND = "mb-2 text-xs tracking-wider text-primary uppercase";
const FIELD = "field border-2 border-primary bg-surface px-2 py-1 text-ink";
const BUTTON = "bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

export default function FontPicker() {
  const { font, setFont, customFont, addCustomFont } = useAppearance();
  const [adding, setAdding] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const options: FontOption[] = [
    ...FONTS.map((f) => ({ value: f.id, label: f.label, family: f.family })),
    ...(customFont
      ? [{ value: "custom", label: `Custom: ${customFont.label}`, family: `"${customFont.family}", monospace` }]
      : []),
  ];

  const close = () => {
    setAdding(false);
    setUrl("");
    setError(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const message = await addCustomFont(url);
    setLoading(false);
    if (message) setError(message);
    else close();
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={LEGEND}>fonts</legend>
      <FontSelect
        options={options}
        value={font}
        onChange={(v) => setFont(v as FontId)}
        onAddCustom={() => setAdding(true)}
      />
      {adding && (
        <form className="flex flex-col gap-2" onSubmit={submit}>
          <input
            type="url"
            autoFocus
            aria-label="Custom font URL"
            placeholder="Google Fonts or .woff2 link"
            className={`min-w-0 text-xs placeholder:text-primary ${FIELD}`}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError(null);
            }}
          />
          <div className="flex justify-end gap-2">
            <button type="button" className={BUTTON} onClick={close}>
              cancel
            </button>
            <button type="submit" disabled={!url.trim() || loading} className={BUTTON}>
              {loading ? "loading…" : "add"}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-xs text-ink">
              {error}
            </p>
          )}
        </form>
      )}
    </fieldset>
  );
}
