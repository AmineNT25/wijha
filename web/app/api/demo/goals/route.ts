import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanNumber, cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const title = cleanString(body.title ?? body.titleEn ?? body.titleFr, "Goal title", 2, 160);
    const repo = getDemoRepository();
    const result = await repo.createGoal(
      {
        studentId: cleanString(body.studentId, "Student ID", 1, 80),
        title,
        titleFr: typeof body.titleFr === "string" && body.titleFr.trim() ? body.titleFr.trim().slice(0, 160) : title,
        titleEn: typeof body.titleEn === "string" && body.titleEn.trim() ? body.titleEn.trim().slice(0, 160) : title,
        titleAr: typeof body.titleAr === "string" && body.titleAr.trim() ? body.titleAr.trim().slice(0, 160) : title,
        progress: Math.round(cleanNumber(body.progress ?? 0, "Progress", 0, 100)),
        completedMonth:
          typeof body.completedMonth === "string" && body.completedMonth.trim()
            ? body.completedMonth.trim().slice(0, 10)
            : null,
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
