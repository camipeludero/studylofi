/** The password-reset email links back to the app with ?token=… */
export const resetToken = () => new URLSearchParams(window.location.search).get("token");

export function clearResetToken() {
  const url = new URL(window.location.href);
  url.searchParams.delete("token");
  window.history.replaceState(null, "", url);
}
