import { WindowFooter } from "../Basic/Window";

export default function About() {
  return (
    <>
      <div className="min-h-0 flex-auto space-y-3 overflow-y-auto p-4 text-sm">
        <p className="text-base font-bold">studylofi</p>
        <p>Pomodoro, to-dos and lofi ambience in one cozy desktop, for studying and working.</p>
        <p className="text-xs opacity-70">
          Icons:{" "}
          <a className="underline underline-offset-2" href="https://www.streamlinehq.com" target="_blank" rel="noreferrer">
            Streamline
          </a>{" "}
          (Pixel, CC BY 4.0) and pixelarticons (MIT).
        </p>
      </div>
      <WindowFooter>
        <span>
          Made with ♥ by{" "}
          <a className="underline underline-offset-2" href="https://github.com/camipeludero" target="_blank" rel="noreferrer">
            Cami
          </a>
        </span>
      </WindowFooter>
    </>
  );
}
