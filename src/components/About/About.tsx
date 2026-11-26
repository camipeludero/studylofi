import { WindowFooter } from "../Basic/Window";

export default function About() {
  return (
    <>
      <div className="space-y-3 p-4 text-sm">
        <p className="text-base font-bold">studylofi</p>
        <p>Pomodoro, to-dos and lofi ambience in one study/coding buddy.</p>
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
      <WindowFooter>Made with ♥ by Cami</WindowFooter>
    </>
  );
}
