import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanNumber, cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const repo = getDemoRepository();
    const result = await repo.createInterest(
      {
        studentId: cleanString(body.studentId, "Student ID", 1, 80),
        category: cleanString(body.category, "Interest category", 2, 120),
        score: Math.round(cleanNumber(body.score, "Score", 0, 100)),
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
