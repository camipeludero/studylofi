import { useState, type FormEvent } from "react";
import type { AuthApi } from "./authApi";
import { BTN, FIELD, LINK } from "./ui";

export type Mode = "signin" | "signup" | "forgot";

const SUBMIT: Record<Mode, string> = { signin: "sign in", signup: "create account", forgot: "send reset link" };
const SENT: Partial<Record<Mode, string>> = {
  signup: "Check your inbox to confirm your email, then sign in.",
  forgot: "If that email has an account, a reset link is on its way.",
};

/** Email + password: sign in, create an account, or ask for a reset link. */
export default function EmailForm({ api, onSignedIn }: { api: AuthApi; onSignedIn: () => void }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const switchTo = (m: Mode) => {
    setMode(m);
    setError(null);
    setSent(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const err =
      mode === "signin"
        ? await api.signInEmail(email, password)
        : mode === "signup"
          ? await api.signUpEmail(name.trim() || email.split("@")[0]!, email, password)
          : await api.requestReset(email);
    setBusy(false);
    setError(err);
    if (err) return;
    if (mode === "signin") onSignedIn();
    else setSent(SENT[mode]!);
  };

  if (sent)
    return (
      <div className="flex flex-col gap-2 text-xs">
        <p role="status">{sent}</p>
        <button type="button" className={`${LINK} self-start`} onClick={() => switchTo("signin")}>
          back to sign in
        </button>
      </div>
    );

  return (
    <form className="flex flex-col gap-2 text-xs" onSubmit={submit}>
      {mode === "signup" && (
        <input aria-label="Name" placeholder="name" autoComplete="name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} />
      )}
      <input
        aria-label="Email"
        type="email"
        required
        placeholder="email"
        autoComplete="email"
        className={FIELD}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {mode !== "forgot" && (
        <input
          aria-label="Password"
          type="password"
          required
          minLength={8}
          placeholder={mode === "signup" ? "password (8+ characters)" : "password"}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          className={FIELD}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      )}
      <button type="submit" className={BTN} disabled={busy}>
        {busy ? "…" : SUBMIT[mode]}
      </button>
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap justify-between gap-2">
        {mode === "signin" ? (
          <>
            <button type="button" className={LINK} onClick={() => switchTo("signup")}>
              create an account
            </button>
            <button type="button" className={LINK} onClick={() => switchTo("forgot")}>
              forgot password?
            </button>
          </>
        ) : (
          <button type="button" className={LINK} onClick={() => switchTo("signin")}>
            back to sign in
          </button>
        )}
      </div>
    </form>
  );
}
