import { WindowFooter } from "../Basic/Window";

export default function About() {
  return (
    <>
      <div className="min-h-0 flex-auto space-y-3 overflow-y-auto p-4 text-sm">
        <p className="text-base font-bold">lofi desk</p>
        <p>Pomodoro, to-dos and lofi ambience in one cozy desktop, for studying and working.</p>
        <p>
          <a
            className="underline underline-offset-2"
            href="https://portfolio-camipeludero.vercel.app/"
            target="_blank"
            rel="noreferrer"
          >
            portfolio
          </a>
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
