import { MusicProvider } from "./components/Player/MusicContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";
import { AppearanceProvider } from "./settings/AppearanceContext";

export default function App() {
  return (
    <AppearanceProvider>
      <WindowManagerProvider>
        <MusicProvider>
          <Desktop />
        </MusicProvider>
      </WindowManagerProvider>
    </AppearanceProvider>
  );
}
