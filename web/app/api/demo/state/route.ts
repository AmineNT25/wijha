import { getDemoRepository } from "@/lib/demo";
import { sanitizeErrorResponse } from "@/lib/demo/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sinceParam = searchParams.get("since");

  try {
    const repo = getDemoRepository();

    if (sinceParam !== null && /^\d+$/.test(sinceParam)) {
      const since = Number(sinceParam);
      const revision = await repo.getRevision();
      if (revision <= since) {
        return Response.json(
          { changed: false, revision, storageDriver: repo.driver },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
    }

    const snapshot = await repo.getSnapshot();
    return Response.json(
      { changed: true, revision: snapshot.meta.revision, snapshot },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return sanitizeErrorResponse(error);
  }
}
