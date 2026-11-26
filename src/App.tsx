import Desktop from "./desktop/Desktop";
import { WindowManagerProvider } from "./desktop/WindowManager";

export default function App() {
  return (
    <WindowManagerProvider>
      <Desktop />
    </WindowManagerProvider>
  );
}
