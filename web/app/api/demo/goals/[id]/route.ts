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
    const result = await repo.updateGoal(
      id,
      {
        title:
          body.title !== undefined
            ? cleanString(body.title, "Goal title", 2, 160)
            : undefined,
        titleFr:
          body.titleFr !== undefined
            ? cleanString(body.titleFr, "Goal title (FR)", 2, 160)
            : undefined,
        titleEn:
          body.titleEn !== undefined
            ? cleanString(body.titleEn, "Goal title (EN)", 2, 160)
            : undefined,
        titleAr:
          body.titleAr !== undefined
            ? cleanString(body.titleAr, "Goal title (AR)", 2, 160)
            : undefined,
        progress:
          body.progress !== undefined
            ? Math.round(cleanNumber(body.progress, "Progress", 0, 100))
            : undefined,
        completedMonth:
          body.completedMonth === null
            ? null
            : typeof body.completedMonth === "string" && body.completedMonth.trim()
              ? body.completedMonth.trim().slice(0, 10)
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
    const result = await repo.deleteGoal(id, {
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
