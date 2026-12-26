import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const repo = getDemoRepository();
    const result = await repo.createSchool(
      {
        name: cleanString(body.name, "School name", 2, 140),
        city: cleanString(body.city, "City", 2, 100),
        levelType: cleanString(body.levelType, "Level type", 2, 60),
      },
      {
        name: session.fullName,
        role: session.role,
        clientId: readClientId(request),
      },
    );
    const snapshot = await repo.getSnapshot();
    return Response.json(
      { id: result.id, revision: result.revision, snapshot },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}
