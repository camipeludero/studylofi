import { useState } from "react";
import { useNow } from "@/hooks/useNow";
import { dayKey } from "@/lib/days";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { eventsOn, monthGrid, monthOf, shiftMonth } from "./calendarLogic";
import { connectGoogle, googleConfigured } from "./googleCalendar";
import { useGoogleEvents, type GoogleStatus } from "./useGoogleEvents";

const NAV_BTN = "bevel-btn flex size-7 items-center justify-center border-2 border-primary bg-surface text-ink";
const SMALL_BTN = "bevel-btn border-2 border-primary bg-surface px-2 py-0.5 text-xs text-ink";
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const FOOTER: Record<GoogleStatus, string> = {
  off: "",
  expired: "google calendar: reconnect",
  loading: "loading events…",
  ready: "google calendar",
  error: "couldn't load events",
};

const parse = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
};

/** calendar.exe: a month at a glance; with Google Calendar connected (⚙), the day's events too. */
export default function Calendar() {
  const today = dayKey(useNow(60_000));
  const { hour12 } = useAppearance();
  const [view, setView] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() }));
  const [selected, setSelected] = useState(today);
  const [problem, setProblem] = useState<string | null>(null);
  const days = monthGrid(view.year, view.month);
  const { status, events, setLink } = useGoogleEvents(days[0]!, days.at(-1)!);
  const shown = `${view.year}-${String(view.month + 1).padStart(2, "0")}`;
  const agenda = eventsOn(events, selected);

  const goToday = () => {
    setView({ year: parse(today).getFullYear(), month: parse(today).getMonth() });
    setSelected(today);
  };
  const reconnect = () =>
    connectGoogle(true).then(
      (link) => (setLink(link), setProblem(null)),
      (err: Error) => setProblem(err.message),
    );

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-y-auto p-3 text-sm text-ink">
        <div className="flex items-center gap-1">
          <button type="button" className={NAV_BTN} aria-label="Previous month" onClick={() => setView((v) => shiftMonth(v, -1))}>
            <CustomIcon name="prev" className="size-4" color="currentColor" />
          </button>
          <p className="flex-1 text-center font-bold lowercase" aria-live="polite">
            {new Date(view.year, view.month, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </p>
          <button type="button" className={SMALL_BTN} onClick={goToday}>
            today
          </button>
          <button type="button" className={NAV_BTN} aria-label="Next month" onClick={() => setView((v) => shiftMonth(v, 1))}>
            <CustomIcon name="next" className="size-4" color="currentColor" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center text-xs" role="group" aria-label="Days">
          {WEEKDAYS.map((d, i) => (
            <span key={i} aria-hidden="true" className="py-0.5 tracking-wider text-primary">
              {d}
            </span>
          ))}
          {days.map((day) => {
            const count = eventsOn(events, day).length;
            const isToday = day === today;
            return (
              <button
                key={day}
                type="button"
                aria-label={`${parse(day).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}${count ? `, ${count} ${count === 1 ? "event" : "events"}` : ""}`}
                aria-pressed={day === selected}
                aria-current={isToday ? "date" : undefined}
                onClick={() => setSelected(day)}
                className={`relative flex aspect-square min-h-7 items-center justify-center border-2 tabular-nums ${
                  day === selected ? "border-border" : "border-transparent"
                } ${isToday ? "bg-primary text-surface" : "hover:bg-highlight"} ${monthOf(day) === shown ? "" : "opacity-40"}`}
              >
                {Number(day.slice(8))}
                {count > 0 && <span aria-hidden="true" className={`absolute bottom-0.5 size-1 ${isToday ? "bg-surface" : "bg-primary"}`} />}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-col gap-1 border-t-2 border-dashed border-primary/40 pt-2 text-xs">
          <p className="tracking-wider text-primary uppercase">
            {selected === today ? "today" : parse(selected).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
          </p>
          {status === "expired" ? (
            <button type="button" className={`${SMALL_BTN} self-start`} onClick={reconnect}>
              reconnect google calendar
            </button>
          ) : agenda.length > 0 ? (
            <ul aria-label="Events" className="flex flex-col gap-0.5">
              {agenda.map((e) => (
                <li key={`${e.id}-${selected}`} className="flex gap-2">
                  <span className="w-16 shrink-0 text-primary tabular-nums">{e.start ? formatClock(e.start, { hour12 }) : "all day"}</span>
                  {e.link ? (
                    <a className="min-w-0 truncate underline-offset-2 hover:underline" href={e.link} target="_blank" rel="noreferrer">
                      {e.title}
                    </a>
                  ) : (
                    <span className="min-w-0 truncate">{e.title}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="opacity-70">
              {status === "off" ? (googleConfigured ? "Connect Google Calendar in ⚙ to see your events" : "") : status === "ready" ? "Nothing planned" : ""}
            </p>
          )}
          {problem && <p role="alert">{problem}</p>}
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {FOOTER[status]}
        </span>
      </WindowFooter>
    </>
  );
}
