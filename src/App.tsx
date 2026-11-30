import { AccountProvider } from "./account/AccountContext";
import { VideoProvider } from "./components/Player/VideoContext";
import { PomodoroProvider } from "./components/Pomodoro/PomodoroContext";
import { RadioProvider } from "./components/Radio/RadioContext";
import { WeatherProvider } from "./components/Weather/WeatherContext";
import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { PhoneContext } from "./phone/phone.context";
import PhoneShell from "./phone/PhoneShell";
import { AppearanceProvider } from "./settings/AppearanceContext";

/** Phones get the home-screen layout; same providers, so data, theme and sync are shared. */
export const PHONE_QUERY = "(max-width: 639px)";

export default function App() {
  const phone = useMediaQuery(PHONE_QUERY);
  return (
    <AccountProvider>
      <AppearanceProvider>
        <WindowManagerProvider>
          <VideoProvider>
            <RadioProvider>
              <WeatherProvider>
                <PomodoroProvider>
                  <PhoneContext value={phone}>{phone ? <PhoneShell /> : <Desktop />}</PhoneContext>
                </PomodoroProvider>
              </WeatherProvider>
            </RadioProvider>
          </VideoProvider>
        </WindowManagerProvider>
      </AppearanceProvider>
    </AccountProvider>
  );
}
