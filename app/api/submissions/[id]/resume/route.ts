import { authorizeMutation, errorResponse, jsonResponse } from "@/lib/server/api";
import { resumeAttempt } from "@/lib/server/assignments";

interface ResumeRouteContext {
  params: Promise<{ id: string }>;
}

// "Làm tiếp" on a paused exam: the clock goes on from where it stopped. An exam that was not
// paused (another tab already resumed it) is an answer the page can use as it is.
export async function POST(request: Request, { params }: ResumeRouteContext) {
  const auth = await authorizeMutation(request);
  if (auth.response) {
    return auth.response;
  }
  try {
    const { id } = await params;
    const result = await resumeAttempt(auth.account.id, id);
    if (result.status === "resumed" || result.status === "not_paused") {
      return jsonResponse({ status: result.status });
    }
    return jsonResponse({ code: result.status }, result.status === "not_found" ? 404 : 409);
  } catch (error) {
    return errorResponse(error);
  }
}
