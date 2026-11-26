import { MusicProvider } from "./components/Player/MusicContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";

export default function App() {
  return (
    <WindowManagerProvider>
      <MusicProvider>
        <Desktop />
      </MusicProvider>
    </WindowManagerProvider>
  );
}
