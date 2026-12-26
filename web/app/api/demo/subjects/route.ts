import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import {
  cleanNumber,
  cleanString,
  DemoError,
  sanitizeErrorResponse,
} from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const maxScore = body.maxScore !== undefined ? cleanNumber(body.maxScore, "Max score", 1, 100) : 20;
    const score = cleanNumber(body.score, "Score", 0, maxScore);
    const validatedByParent =
      (session.role === "parent" || session.role === "admin") &&
      Boolean(body.validatedByParent);

    const studentId = cleanString(body.studentId, "Student ID", 1, 80);
    if (!studentId) throw new DemoError("Student ID is required.", 400);

    const repo = getDemoRepository();
    const result = await repo.createSubject(
      {
        studentId,
        subject: cleanString(body.subject, "Subject", 2, 100),
        score,
        maxScore,
        term:
          typeof body.term === "string" && body.term.trim()
            ? body.term.trim().slice(0, 60)
            : "Trimestre 2 · 2025",
        trend: body.trend !== undefined ? cleanNumber(body.trend, "Trend", -20, 20) : 0,
        validatedByParent,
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
