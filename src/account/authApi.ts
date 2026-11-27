import { getClient } from "@/sync/neon";

export type User = { id: string; name: string; email: string; image?: string | null };

/** What the account window needs from sign-in; errors come back as a message. */
export type AuthApi = {
  getUser(): Promise<User | null>;
  signInGoogle(): Promise<string | null>;
  signInEmail(email: string, password: string): Promise<string | null>;
  signUpEmail(name: string, email: string, password: string): Promise<string | null>;
  requestReset(email: string): Promise<string | null>;
  resetPassword(token: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
  /** deletes the account and its saved desk (db/migrations/0002_delete_my_account.sql) */
  deleteAccount(): Promise<string | null>;
};

type Result = { error?: { message?: string } | null };
const message = (r: Result) => (r.error ? (r.error.message ?? "something went wrong") : null);
const home = () => window.location.origin + "/";

export const neonAuth: AuthApi = {
  async getUser() {
    const { data } = await (await getClient()).auth.getSession();
    const u = data?.user;
    return u ? { id: u.id, name: u.name, email: u.email, image: u.image } : null;
  },
  async signInGoogle() {
    return message(await (await getClient()).auth.signIn.social({ provider: "google", callbackURL: home() }));
  },
  async signInEmail(email, password) {
    return message(await (await getClient()).auth.signIn.email({ email, password }));
  },
  async signUpEmail(name, email, password) {
    return message(await (await getClient()).auth.signUp.email({ name, email, password, callbackURL: home() }));
  },
  async requestReset(email) {
    return message(await (await getClient()).auth.requestPasswordReset({ email, redirectTo: home() }));
  },
  async resetPassword(token, newPassword) {
    return message(await (await getClient()).auth.resetPassword({ token, newPassword }));
  },
  async signOut() {
    await (await getClient()).auth.signOut();
  },
  async deleteAccount() {
    const client = await getClient();
    const { error } = await client.rpc("delete_my_account");
    if (error) return error.message || "Couldn't delete your account. Try again later.";
    await client.auth.signOut().catch(() => {
      // the session went with the account
    });
    return null;
  },
};
