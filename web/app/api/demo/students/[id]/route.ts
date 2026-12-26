import { getDemoRepository } from "@/lib/demo";
import { readClientId, requireDemoSession } from "@/lib/demo/session";
import {
  cleanEmail,
  cleanLanguage,
  cleanOptionalAge,
  cleanSchoolLevel,
  cleanString,
  sanitizeErrorResponse,
  type UpdateStudentInput,
} from "@/lib/demo/types";

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const input: UpdateStudentInput = {};
    if (body.fullName !== undefined) {
      input.fullName = cleanString(body.fullName, "Full name", 2, 120);
    }
    if (body.email !== undefined) {
      input.email = cleanEmail(body.email);
    }
    if (body.age !== undefined) {
      input.age = cleanOptionalAge(body.age);
    }
    if (body.schoolId !== undefined) {
      input.schoolId =
        typeof body.schoolId === "string" && body.schoolId.trim()
          ? body.schoolId.trim()
          : null;
    }
    if (body.schoolLevel !== undefined) {
      input.schoolLevel = cleanSchoolLevel(body.schoolLevel);
    }
    if (body.preferredLanguage !== undefined) {
      input.preferredLanguage = cleanLanguage(body.preferredLanguage);
    }
    if (body.parentUserId !== undefined) {
      input.parentUserId =
        typeof body.parentUserId === "string" && body.parentUserId.trim()
          ? body.parentUserId.trim()
          : null;
    }

    const repo = getDemoRepository();
    const result = await repo.updateStudent(id, input, {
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

export async function DELETE(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireDemoSession();
    const { id } = await ctx.params;
    const repo = getDemoRepository();
    const result = await repo.deleteStudent(id, {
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
