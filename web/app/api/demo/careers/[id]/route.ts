import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanNumber, cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const repo = getDemoRepository();
    const result = await repo.updateCareer(
      id,
      {
        title:
          body.title !== undefined
            ? cleanString(body.title, "Career title", 2, 120)
            : undefined,
        category:
          body.category !== undefined
            ? cleanString(body.category, "Category", 2, 100)
            : undefined,
        studyYears:
          body.studyYears !== undefined
            ? Math.round(cleanNumber(body.studyYears, "Study years", 0, 12))
            : undefined,
        description:
          body.description !== undefined
            ? cleanString(body.description, "Description", 5, 300)
            : undefined,
        longDescription:
          body.longDescription !== undefined
            ? cleanString(body.longDescription, "Long description", 5, 800)
            : undefined,
        color:
          typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())
            ? body.color.trim()
            : undefined,
        minAverageRecommended:
          body.minAverageRecommended !== undefined
            ? cleanNumber(body.minAverageRecommended, "Recommended average", 0, 20)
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

export async function DELETE(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const repo = getDemoRepository();
    const result = await repo.deleteCareer(id, {
      name: session.fullName,
      role: session.role,
      clientId: readClientId(request),
    });
    const snapshot = await repo.getSnapshot();
    return Response.json(
      { revision: result.revision, snapshot },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}
