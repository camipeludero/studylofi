import { useLocalStorage } from "@/hooks/useLocalStorage";
import { WindowFooter } from "../Basic/Window";
import Section from "./Section";
import { SECTIONS } from "./sections";

export const OPEN_SECTIONS_KEY = "studylofi.settings.open";

/** settings.exe: what applies everywhere. Each widget keeps its own settings behind ⚙ in its title bar. */
export default function Settings() {
  const [open, setOpen] = useLocalStorage<string[]>(OPEN_SECTIONS_KEY, ["themes"]);
  const toggle = (id: string, isOpen: boolean) =>
    setOpen((list) => (isOpen ? [...new Set([...list, id])] : list.filter((s) => s !== id)));

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-3 overflow-y-auto p-4 text-sm text-ink">
        {SECTIONS.filter((s) => !s.hidden).map((s) => (
          <Section key={s.id} title={s.title} open={open.includes(s.id)} onToggle={(isOpen) => toggle(s.id, isOpen)}>
            {s.content}
          </Section>
        ))}
      </div>
      <WindowFooter />
    </>
  );
}
