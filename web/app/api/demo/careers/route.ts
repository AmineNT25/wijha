import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanNumber, cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const description = cleanString(body.description, "Description", 5, 300);
    const color =
      typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())
        ? body.color.trim()
        : "#10285F";

    const repo = getDemoRepository();
    const result = await repo.createCareer(
      {
        title: cleanString(body.title, "Career title", 2, 120),
        category: cleanString(body.category, "Category", 2, 100),
        studyYears: Math.round(cleanNumber(body.studyYears ?? 5, "Study years", 0, 12)),
        description,
        longDescription:
          typeof body.longDescription === "string" && body.longDescription.trim()
            ? body.longDescription.trim().slice(0, 800)
            : description,
        color,
        minAverageRecommended: cleanNumber(
          body.minAverageRecommended ?? 12,
          "Recommended average",
          0,
          20,
        ),
        studentId:
          typeof body.studentId === "string" && body.studentId.trim()
            ? body.studentId.trim()
            : undefined,
        initialMatch:
          body.initialMatch !== undefined
            ? Math.round(cleanNumber(body.initialMatch, "Match score", 0, 100))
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
      { id: result.id, revision: result.revision, snapshot },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}
