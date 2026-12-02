import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { LOCAL_USER_COOKIE } from "../config";
import { hasSupabaseConfig, supabaseAnonKey, supabaseServiceKey, supabaseUrl } from "./env";

export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a server component: cookies are read-only there. The middleware refreshes sessions.
        }
      },
    },
  });
}

/** Bypasses RLS. Only for trusted server code (placing orders, support tickets). Never send to the browser. */
export function supabaseAdmin() {
  return createClient(supabaseUrl(), supabaseServiceKey(), { auth: { persistSession: false } });
}

export async function currentUser(): Promise<{ id: string; email: string } | null> {
  if (!hasSupabaseConfig()) {
    const store = await cookies();
    const raw = store.get(LOCAL_USER_COOKIE)?.value;
    if (!raw) return null;
    try {
      const parsed = JSON.parse(decodeURIComponent(raw)) as { id?: string; email?: string };
      if (parsed.id && parsed.email) return { id: parsed.id, email: parsed.email };
    } catch {
      return null;
    }
    return null;
  }
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user?.email) return null;
  return { id: data.user.id, email: data.user.email };
}
