import { eventsOn, monthGrid, monthOf } from "@/components/Calendar/calendarLogic";
import { useGoogleEvents } from "@/components/Calendar/useGoogleEvents";
import { useNow } from "@/hooks/useNow";
import { dayKey } from "@/lib/days";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import type { TileSize } from "../homeLayout";
import Tile from "./Tile";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/** Today's date and events (from Google Calendar, when connected); big adds the month. */
export default function CalendarTile({ size, onOpen }: { size: TileSize; onOpen: () => void }) {
  const now = useNow(60_000);
  const today = dayKey(now);
  const { hour12 } = useAppearance();
  const big = size === "big";
  const days = big ? monthGrid(now.getFullYear(), now.getMonth()) : [today];
  const { status, events } = useGoogleEvents(days[0]!, days.at(-1)!);
  const agenda = eventsOn(events, today);
  const room = size === "small" ? 1 : big ? 2 : 3;
  const note = status === "expired" ? "reconnect in calendar" : status === "ready" ? "nothing planned" : status === "loading" ? "loading…" : "";

  const list = (
    <ul aria-label="Today's events" className="flex min-w-0 flex-col gap-0.5 text-[0.7rem]">
      {agenda.slice(0, room).map((e) => (
        <li key={e.id} className="flex gap-1.5">
          <span className="shrink-0 font-bold tabular-nums">{e.start ? formatClock(e.start, { hour12 }) : "all day"}</span>
          <span className="truncate">{e.title}</span>
        </li>
      ))}
      {agenda.length > room && <li className="opacity-70">+{agenda.length - room} more</li>}
      {agenda.length === 0 && note && <li className="opacity-70">{note}</li>}
    </ul>
  );

  if (big) {
    return (
      <Tile label="calendar" onOpen={onOpen} className="h-60 gap-1 p-2.5">
        <span className="flex justify-between text-[0.65rem]">
          <span>calendar</span>
          <span className="font-bold lowercase">{now.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
        </span>
        <div className="grid grid-cols-7 text-center text-[0.6rem] tabular-nums" aria-hidden="true">
          {LETTERS.map((l, i) => (
            <span key={i} className="opacity-70">
              {l}
            </span>
          ))}
          {days.map((day) => (
            <span
              key={day}
              className={`relative py-0.5 ${day === today ? "rounded-[4px] bg-bar font-bold text-on-bar" : ""} ${monthOf(day) === monthOf(today) ? "" : "opacity-30"}`}
            >
              {Number(day.slice(8))}
              {day !== today && eventsOn(events, day).length > 0 && <span className="absolute bottom-0 left-1/2 size-0.5 -translate-x-1/2 bg-current" />}
            </span>
          ))}
        </div>
        {list}
      </Tile>
    );
  }

  return (
    <Tile label="calendar" onOpen={onOpen} className={`h-28 p-2.5 ${size === "wide" ? "flex-row items-center gap-3" : "gap-1"}`}>
      <div className="flex shrink-0 items-center gap-2">
        <span className="flex size-11 items-center justify-center rounded-[6px] bg-bar text-2xl text-on-bar tabular-nums">{now.getDate()}</span>
        <span className="flex flex-col text-[0.7rem] leading-tight">
          <span className="font-bold lowercase">{now.toLocaleDateString(undefined, { weekday: "long" })}</span>
          <span className="lowercase opacity-80">{now.toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span>
        </span>
      </div>
      {list}
    </Tile>
  );
}
