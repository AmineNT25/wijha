import { SqliteDemoRepository } from "./sqliteRepository";
import { SupabaseDemoRepository } from "./supabaseRepository";
import { DemoError, type DemoRepository } from "./types";

let cachedRepository: DemoRepository | null = null;

export function getDemoRepository(): DemoRepository {
  if (cachedRepository) return cachedRepository;

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const forcedDriver = (process.env.DEMO_STORAGE_DRIVER || "").trim().toLowerCase();

  if (supabaseUrl && serviceRoleKey && forcedDriver !== "sqlite") {
    cachedRepository = new SupabaseDemoRepository(supabaseUrl, serviceRoleKey);
    return cachedRepository;
  }

  // On Vercel, shared persistent storage MUST use Supabase PostgreSQL (never ephemeral local disk).
  if (process.env.VERCEL === "1" || forcedDriver === "supabase") {
    throw new DemoError(
      "Shared live demo storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment variables and apply supabase/migrations/20261222090000_shared_live_demo_schema.sql.",
      503,
    );
  }

  cachedRepository = new SqliteDemoRepository();
  return cachedRepository;
}
