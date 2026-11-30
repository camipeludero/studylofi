import { AccountProvider } from "./account/AccountContext";
import { VideoProvider } from "./components/Player/VideoContext";
import { PomodoroProvider } from "./components/Pomodoro/PomodoroContext";
import { RadioProvider } from "./components/Radio/RadioContext";
import { WeatherProvider } from "./components/Weather/WeatherContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";
import { AppearanceProvider } from "./settings/AppearanceContext";

export default function App() {
  return (
    <AccountProvider>
      <AppearanceProvider>
        <WindowManagerProvider>
          <VideoProvider>
            <RadioProvider>
              <WeatherProvider>
                <PomodoroProvider>
                  <Desktop />
                </PomodoroProvider>
              </WeatherProvider>
            </RadioProvider>
          </VideoProvider>
        </WindowManagerProvider>
      </AppearanceProvider>
    </AccountProvider>
  );
}
