import { authorizeMutation, errorResponse, jsonResponse } from "@/lib/server/api";
import { pauseAttempt } from "@/lib/server/assignments";

interface PauseRouteContext {
  params: Promise<{ id: string }>;
}

// "Tạm dừng" on a timed exam: the page has saved the draft, and the clock stops here.
export async function POST(request: Request, { params }: PauseRouteContext) {
  const auth = await authorizeMutation(request);
  if (auth.response) {
    return auth.response;
  }
  try {
    const { id } = await params;
    const result = await pauseAttempt(auth.account.id, id);
    if (result.status === "paused") {
      return jsonResponse({ status: result.status });
    }
    return jsonResponse({ code: result.status }, result.status === "not_found" ? 404 : 409);
  } catch (error) {
    return errorResponse(error);
  }
}
