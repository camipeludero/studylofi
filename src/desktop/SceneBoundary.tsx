import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * A broken background scene must never take the desktop down: on error, render nothing
 * (the theme pattern underneath shows through). Keyed by scene id, so switching scenes retries.
 */
export default class SceneBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Background scene failed; showing the theme pattern instead.", error, info.componentStack);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
