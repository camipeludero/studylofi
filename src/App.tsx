import { MusicProvider } from "./components/Player/MusicContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";
import { ThemeProvider } from "./settings/ThemeContext";

export default function App() {
  return (
    <ThemeProvider>
      <WindowManagerProvider>
        <MusicProvider>
          <Desktop />
        </MusicProvider>
      </WindowManagerProvider>
    </ThemeProvider>
  );
}
