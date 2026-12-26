import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import { DemoError, sanitizeErrorResponse } from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    // Only the Demo Administrator may reset the shared dataset.
    const session = await requireDemoSession(["admin"]);
    const body = (await request.json().catch(() => ({}))) as { confirm?: boolean };
    if (body.confirm !== true) {
      throw new DemoError("Reset confirmation is required.", 400);
    }

    const repo = getDemoRepository();
    const result = await repo.resetDataset({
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
