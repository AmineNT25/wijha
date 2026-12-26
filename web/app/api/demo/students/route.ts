import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import {
  cleanEmail,
  cleanLanguage,
  cleanOptionalAge,
  cleanSchoolLevel,
  cleanString,
  sanitizeErrorResponse,
} from "@/lib/demo/types";

export async function POST(request: Request) {
  try {
    const session = await requireDemoSession();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const repo = getDemoRepository();
    const result = await repo.createStudent(
      {
        fullName: cleanString(body.fullName, "Full name", 2, 120),
        email: cleanEmail(body.email),
        age: cleanOptionalAge(body.age),
        schoolId:
          typeof body.schoolId === "string" && body.schoolId.trim()
            ? body.schoolId.trim()
            : null,
        schoolLevel: cleanSchoolLevel(body.schoolLevel),
        preferredLanguage: cleanLanguage(body.preferredLanguage),
        parentUserId:
          typeof body.parentUserId === "string" && body.parentUserId.trim()
            ? body.parentUserId.trim()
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
