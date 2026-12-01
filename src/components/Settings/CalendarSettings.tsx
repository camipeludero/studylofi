import { useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { connectGoogle, disconnectGoogle, GOOGLE_KEY, googleConfigured, isLive, prepareGoogle, type GoogleLink } from "../Calendar/googleCalendar";

const BTN = "bevel-btn self-start border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

/** calendar.exe ⚙: connect or disconnect Google Calendar (read-only). */
export default function CalendarSettings() {
  const [link, setLink] = useLocalStorage<GoogleLink | null>(GOOGLE_KEY, null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(prepareGoogle, []);

  if (!googleConfigured) return <p className="text-xs">Google Calendar isn't set up on this site yet.</p>;

  const connect = () => {
    setBusy(true);
    setProblem(null);
    connectGoogle(Boolean(link))
      .then(setLink, (err: Error) => setProblem(err.message))
      .finally(() => setBusy(false));
  };

  return (
    <div className="flex flex-col gap-2 text-xs">
      <p className="tracking-wider text-primary uppercase">google calendar</p>
      {link ? (
        <>
          <p>{isLive(link) ? "Connected: showing your main calendar." : "Connected, but Google needs you to confirm again."}</p>
          {!isLive(link) && (
            <button type="button" className={BTN} disabled={busy} onClick={connect}>
              reconnect
            </button>
          )}
          <button
            type="button"
            className={BTN}
            onClick={() => {
              disconnectGoogle(link);
              setLink(null);
            }}
          >
            disconnect
          </button>
        </>
      ) : (
        <button type="button" className={BTN} disabled={busy} onClick={connect}>
          connect google calendar
        </button>
      )}
      {problem && <p role="alert">{problem}</p>}
      <p className="text-[0.625rem] opacity-70">
        Read-only: studylofi can see your events but never change them. They go straight from Google to this browser and aren't saved to your
        account. Google asks you to confirm again about once an hour.
      </p>
    </div>
  );
}
