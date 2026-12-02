import { z } from "zod";
import { LOCAL_USER_COOKIE } from "@/lib/config";
import { fail, ok, parseBody } from "@/lib/http";
import { hasSupabaseConfig } from "@/lib/supabase/env";

export async function GET() {
  return ok({ mode: hasSupabaseConfig() ? "supabase" : "local" });
}

export async function POST(req: Request) {
  if (hasSupabaseConfig()) return fail(400, "Supabase auth is active");
  const [body, err] = await parseBody(req, z.object({ email: z.string().email() }));
  if (err) return err;
  const email = body.email.toLowerCase().trim();
  const id = `local_${Buffer.from(email).toString("hex").slice(0, 24)}`;
  const res = ok({ user: { id, email } });
  res.cookies.set(LOCAL_USER_COOKIE, encodeURIComponent(JSON.stringify({ id, email })), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = ok({ signedOut: true });
  res.cookies.delete(LOCAL_USER_COOKIE);
  return res;
}
