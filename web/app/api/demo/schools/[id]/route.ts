import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { cleanString, sanitizeErrorResponse } from "@/lib/demo/types";

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const repo = getDemoRepository();
    const result = await repo.updateSchool(
      id,
      {
        name: body.name !== undefined ? cleanString(body.name, "School name", 2, 140) : undefined,
        city: body.city !== undefined ? cleanString(body.city, "City", 2, 100) : undefined,
        levelType:
          body.levelType !== undefined
            ? cleanString(body.levelType, "Level type", 2, 60)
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
    const result = await repo.deleteSchool(id, {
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
