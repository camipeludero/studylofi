import { useState, type FormEvent } from "react";
import { useAppearance } from "@/settings/AppearanceContext";
import { FONTS, type FontId } from "@/settings/fonts";

const LEGEND = "mb-2 text-xs tracking-wider text-primary uppercase";
const FIELD = "field border-2 border-primary bg-surface px-2 py-1 text-ink";

export default function FontPicker() {
  const { font, setFont, customFont, addCustomFont } = useAppearance();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const previewFamily =
    font === "custom" ? `"${customFont?.family}", monospace` : FONTS.find((f) => f.id === font)?.family;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const message = await addCustomFont(url);
    setLoading(false);
    setError(message);
    if (!message) setUrl("");
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={LEGEND}>fonts</legend>
      <select aria-label="Font" className={FIELD} value={font} onChange={(e) => setFont(e.target.value as FontId)}>
        {FONTS.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label}
          </option>
        ))}
        {customFont && <option value="custom">Custom: {customFont.label}</option>}
      </select>
      <p
        aria-label="Font preview"
        className="truncate border-2 border-dashed border-primary px-2 py-1 text-lg text-primary"
        style={{ fontFamily: previewFamily }}
      >
        25:05 study time
      </p>
      <form className="flex gap-2" onSubmit={submit}>
        <input
          type="url"
          aria-label="Custom font URL"
          placeholder="Google Fonts or .woff2 link"
          className={`min-w-0 flex-1 text-xs placeholder:text-primary ${FIELD}`}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError(null);
          }}
        />
        <button type="submit" disabled={!url.trim() || loading} className="bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40">
          {loading ? "loading…" : "add"}
        </button>
      </form>
      {error && (
        <p role="alert" className="text-xs text-ink">
          {error}
        </p>
      )}
    </fieldset>
  );
}
