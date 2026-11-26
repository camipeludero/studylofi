import { MusicProvider } from "./components/Player/MusicContext";
import { WeatherProvider } from "./components/Weather/WeatherContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";
import { AppearanceProvider } from "./settings/AppearanceContext";

export default function App() {
  return (
    <AppearanceProvider>
      <WindowManagerProvider>
        <MusicProvider>
          <WeatherProvider>
            <Desktop />
          </WeatherProvider>
        </MusicProvider>
      </WindowManagerProvider>
    </AppearanceProvider>
  );
}
