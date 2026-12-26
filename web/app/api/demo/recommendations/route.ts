import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanNumber, cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function PUT(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const repo = getDemoRepository();
    const result = await repo.upsertRecommendation(
      {
        studentId: cleanString(body.studentId, "Student ID", 1, 80),
        careerId: cleanString(body.careerId, "Career ID", 1, 80),
        isDiscovered:
          body.isDiscovered !== undefined ? Boolean(body.isDiscovered) : undefined,
        isFavorite:
          body.isFavorite !== undefined ? Boolean(body.isFavorite) : undefined,
        match:
          body.match !== undefined
            ? Math.round(cleanNumber(body.match, "Match score", 0, 100))
            : undefined,
      },
      {
        name: session.fullName,
        role: session.role,
        clientId: readClientId(request),
      },
    );
    const snapshot = await repo.getSnapshot();
    return Response.json(
      { revision: result.revision, snapshot },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}
