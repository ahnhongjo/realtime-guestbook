import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./shared";

type CookieSetter = Parameters<
  NonNullable<Parameters<typeof createServerClient>[2]>["cookies"]["setAll"]
>[0];
type CookieToSet = CookieSetter[number];

export async function createClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieSetter) {
        try {
          cookiesToSet.forEach((cookie: CookieToSet) => {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          });
        } catch {
          // Server components cannot always write cookies directly.
        }
      },
    },
  });
}
