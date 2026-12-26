import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import {
  cleanNumber,
  cleanString,
  DemoError,
  sanitizeErrorResponse,
} from "@/lib/demo/types";

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    if (
      body.validatedByParent !== undefined &&
      session.role !== "parent" &&
      session.role !== "admin"
    ) {
      throw new DemoError(
        "Only a demo parent or administrator can validate a grade.",
        403,
      );
    }

    const maxScore =
      body.maxScore !== undefined ? cleanNumber(body.maxScore, "Max score", 1, 100) : undefined;
    const score =
      body.score !== undefined ? cleanNumber(body.score, "Score", 0, maxScore ?? 100) : undefined;

    const repo = getDemoRepository();
    const result = await repo.updateSubject(
      id,
      {
        subject:
          body.subject !== undefined
            ? cleanString(body.subject, "Subject", 2, 100)
            : undefined,
        score,
        maxScore,
        term:
          body.term !== undefined ? cleanString(body.term, "Term", 2, 60) : undefined,
        trend:
          body.trend !== undefined ? cleanNumber(body.trend, "Trend", -20, 20) : undefined,
        validatedByParent:
          body.validatedByParent !== undefined ? Boolean(body.validatedByParent) : undefined,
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
    const result = await repo.deleteSubject(id, {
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
