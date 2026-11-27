import { useState, type FormEvent } from "react";
import type { AuthApi } from "./authApi";
import { BTN, FIELD } from "./ui";

/** Opened from the reset email link (?token=…). */
export default function NewPassword({ api, token, onDone }: { api: AuthApi; token: string; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const err = await api.resetPassword(token, password);
    setBusy(false);
    setError(err);
    if (!err) onDone();
  };

  return (
    <form className="flex flex-col gap-2 text-xs" onSubmit={submit}>
      <p>Choose a new password.</p>
      <input
        aria-label="New password"
        type="password"
        required
        minLength={8}
        placeholder="new password (8+ characters)"
        autoComplete="new-password"
        className={FIELD}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" className={BTN} disabled={busy}>
        {busy ? "…" : "save password"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
