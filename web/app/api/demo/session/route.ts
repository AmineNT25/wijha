import { NextResponse } from "next/server";
import { DEMO_ACCOUNT_OPTIONS } from "@/data/demoSeedData";
import {
  createSignedDemoSessionToken,
  DEMO_COOKIE_NAME,
  findDemoAccount,
  getDemoCookieOptions,
  getDemoSessionFromCookies,
  isAdminPasscodeRequired,
  verifyAdminPasscode,
} from "@/lib/demo/session";
import { DemoError, sanitizeErrorResponse } from "@/lib/demo/types";

export async function GET() {
  try {
    const session = await getDemoSessionFromCookies();
    return Response.json(
      {
        session,
        availableAccounts: DEMO_ACCOUNT_OPTIONS,
        adminPasscodeRequired: isAdminPasscodeRequired(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      accountId?: string;
      email?: string;
      passcode?: string;
    };

    const account = findDemoAccount({
      accountId: body.accountId,
      email: body.email,
    });
    if (!account) {
      throw new DemoError("Unknown fictional demo account.", 400);
    }

    if (account.role === "admin" && !verifyAdminPasscode(body.passcode)) {
      throw new DemoError("Invalid demo administrator passcode.", 403);
    }

    const { token, session } = createSignedDemoSessionToken({
      userId: account.id,
      email: account.email,
      fullName: account.fullName,
      role: account.role,
      isDemo: true,
    });

    const response = NextResponse.json(
      { session },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(DEMO_COOKIE_NAME, token, getDemoCookieOptions(request));
    return response;
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(DEMO_COOKIE_NAME, "", {
    ...getDemoCookieOptions(request),
    maxAge: 0,
  });
  return response;
}
