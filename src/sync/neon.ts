/**
 * Optional Neon client (accounts + sync). Without both env vars the app runs
 * as before, with no account entry. The SDK loads only when first needed.
 */
const AUTH_URL = import.meta.env.VITE_NEON_AUTH_URL as string | undefined;
const DATA_API_URL = import.meta.env.VITE_NEON_DATA_API_URL as string | undefined;

export const neonConfigured = Boolean(AUTH_URL && DATA_API_URL);

async function makeClient(auth: string, dataApi: string) {
  const { createClient, BetterAuthVanillaAdapter } = await import("@neon/neon-js");
  return createClient({ auth: { adapter: BetterAuthVanillaAdapter(), url: auth }, dataApi: { url: dataApi } });
}

export type NeonClient = Awaited<ReturnType<typeof makeClient>>;

let client: Promise<NeonClient> | null = null;

export function getClient(): Promise<NeonClient> {
  if (!AUTH_URL || !DATA_API_URL) return Promise.reject(new Error("accounts aren't set up"));
  client ??= makeClient(AUTH_URL, DATA_API_URL);
  return client;
}
