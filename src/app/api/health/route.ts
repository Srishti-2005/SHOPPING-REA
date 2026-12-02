import { aiEnabled, AI_MODEL } from "@/lib/ai/model";
import { ok } from "@/lib/http";
import { localHealth } from "@/lib/local-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET() {
  const result: Record<string, unknown> = {
    app: "Shopying",
    ai: aiEnabled() ? { enabled: true, mode: "anthropic", model: AI_MODEL } : { enabled: true, mode: "local-assistant" },
  };
  if (!hasSupabaseConfig()) {
    result.database = localHealth();
    return ok(result);
  }
  try {
    const sb = await supabaseServer();
    const [stores, products, embedded] = await Promise.all([
      sb.from("stores").select("id", { count: "exact", head: true }),
      sb.from("products").select("id", { count: "exact", head: true }),
      sb.from("products").select("id", { count: "exact", head: true }).not("embedding", "is", null),
    ]);
    const error = stores.error ?? products.error;
    result.database = error
      ? { ok: false, error: error.message }
      : { ok: true, mode: "supabase", stores: stores.count, products: products.count, withEmbeddings: embedded.count };
  } catch (e) {
    result.database = { ok: false, error: (e as Error).message };
  }
  return ok(result);
}
