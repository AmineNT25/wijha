import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { DemoRole, DemoSession } from "@/types/demo";
import { DEMO_ACCOUNT_OPTIONS } from "@/data/demoSeedData";
import { DemoError } from "./types";

export const DEMO_COOKIE_NAME = "wijha_demo_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Process-scoped fallback secret only for local dev when DEMO_SESSION_SECRET is unset.
let devFallbackSecret: string | null = null;

function getSessionSecret(): string {
  const configured = process.env.DEMO_SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    // Derive from service key if present so multiple serverless instances validate the same cookie,
    // without exposing the key itself. Recommend setting DEMO_SESSION_SECRET explicitly.
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (serviceKey) {
      return createHmac("sha256", serviceKey)
        .update("wijha-demo-session-key-v1")
        .digest("hex");
    }
    throw new DemoError(
      "DEMO_SESSION_SECRET is not configured on the server.",
      503,
    );
  }
  if (!devFallbackSecret) {
    devFallbackSecret =
      process.env.DEMO_LOCAL_SECRET ||
      createHmac("sha256", process.cwd())
        .update(`wijha-local-demo-${process.env.USER || process.env.USERNAME || "dev"}`)
        .digest("hex") ||
      randomBytes(32).toString("hex");
  }
  return devFallbackSecret;
}

export function isAdminPasscodeRequired(): boolean {
  return Boolean(process.env.DEMO_ADMIN_PASSCODE?.trim());
}

export function verifyAdminPasscode(passcode: string | undefined): boolean {
  const expected = process.env.DEMO_ADMIN_PASSCODE?.trim();
  if (!expected) return true;
  if (!passcode) return false;
  const a = Buffer.from(passcode);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function signToken(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createSignedDemoSessionToken(session: Omit<DemoSession, "exp" | "adminPasscodeRequired">): {
  token: string;
  session: DemoSession;
} {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const fullSession: DemoSession = {
    ...session,
    adminPasscodeRequired: isAdminPasscodeRequired(),
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(fullSession), "utf8").toString(
    "base64url",
  );
  const sig = signToken(encoded);
  return { token: `${encoded}.${sig}`, session: fullSession };
}

export function verifyDemoSessionToken(token: string | undefined): DemoSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expected = signToken(encoded);
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expected);
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as DemoSession;
    if (
      !decoded ||
      decoded.isDemo !== true ||
      typeof decoded.exp !== "number" ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (
      decoded.role !== "student" &&
      decoded.role !== "parent" &&
      decoded.role !== "admin"
    ) {
      return null;
    }
    return {
      ...decoded,
      adminPasscodeRequired: isAdminPasscodeRequired(),
    };
  } catch {
    return null;
  }
}

export async function getDemoSessionFromCookies(): Promise<DemoSession | null> {
  const cookieStore = await cookies();
  return verifyDemoSessionToken(cookieStore.get(DEMO_COOKIE_NAME)?.value);
}

export async function requireDemoSession(
  allowedRoles?: DemoRole[],
): Promise<DemoSession> {
  const session = await getDemoSessionFromCookies();
  if (!session) {
    throw new DemoError(
      "Please sign in with a demo account before modifying shared demo data.",
      401,
    );
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    throw new DemoError(
      "This action is restricted to the demo administrator.",
      403,
    );
  }
  return session;
}

export function getDemoCookieOptions(request?: Request) {
  const isHttps =
    request?.headers.get("x-forwarded-proto") === "https" ||
    request?.url.startsWith("https://") ||
    process.env.VERCEL === "1";

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(isHttps),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function findDemoAccount(identifier: { accountId?: string; email?: string }) {
  if (identifier.accountId) {
    return DEMO_ACCOUNT_OPTIONS.find((a) => a.id === identifier.accountId) ?? null;
  }
  if (identifier.email) {
    const target = identifier.email.trim().toLowerCase();
    return DEMO_ACCOUNT_OPTIONS.find((a) => a.email.toLowerCase() === target) ?? null;
  }
  return null;
}

export function readClientId(request: Request): string | null {
  const raw = request.headers.get("x-wijha-client-id");
  if (!raw) return null;
  return raw.slice(0, 80);
}
