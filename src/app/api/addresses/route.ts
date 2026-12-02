import { z } from "zod";
import { fail, ok, parseBody } from "@/lib/http";
import { localAddAddress, localDeleteAddress, localGetAddresses } from "@/lib/local-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { currentUser, supabaseServer } from "@/lib/supabase/server";

export async function GET() {
  const user = await currentUser();
  if (!user) return fail(401, "needs_login");
  if (!hasSupabaseConfig()) return ok({ addresses: localGetAddresses(user.id) });
  const sb = await supabaseServer();
  const { data } = await sb.from("addresses").select("*").order("created_at", { ascending: false });
  return ok({ addresses: data ?? [] });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail(401, "needs_login");
  const [body, err] = await parseBody(
    req,
    z.object({ label: z.string().min(1).max(30), line1: z.string().min(3).max(200), area: z.string().max(100).default(""), lat: z.number(), lng: z.number() }),
  );
  if (err) return err;
  if (!hasSupabaseConfig()) return ok({ address: localAddAddress(user.id, body) });
  const sb = await supabaseServer();
  const { data, error } = await sb.from("addresses").insert({ ...body, user_id: user.id }).select("*").single();
  if (error) return fail(400, error.message);
  return ok({ address: data });
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return fail(401, "needs_login");
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return fail(400, "id is required");
  if (!hasSupabaseConfig()) {
    localDeleteAddress(user.id, id);
    return ok({ deleted: id });
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("addresses").delete().eq("id", id);
  if (error) return fail(400, error.message);
  return ok({ deleted: id });
}
