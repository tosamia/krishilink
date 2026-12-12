import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client for Next.js App Router.
 *
 * Uses the public/publishable key only (safe in browser when RLS is enabled).
 * Do NOT put service-role/secret keys in client code.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    );
  }

  return createBrowserClient(url, key);
}
