import { createBrowserClient } from "@supabase/ssr";

let client = null;

export function createClient() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || url === "your-supabase-url") return null;

  client = createBrowserClient(url, key);
  return client;
}
