import { isAuthenticated, isSameOrigin } from "../../../../lib/auth";
import { apiKey } from "../../../../lib/ai/config";
import { deleteTag, getTagState } from "../../../../lib/ai/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) return new Response("Unauthorized", { status: 401 });
  try {
    const state = await getTagState(20);
    return Response.json(
      { available: apiKey() !== null, ...state },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return new Response("AI features are unavailable right now.", { status: 503 });
  }
}

// Deletes one tag everywhere, on the user's explicit request from the tag's page.
export async function DELETE(request: Request) {
  if (!(await isAuthenticated())) return new Response("Unauthorized", { status: 401 });
  if (!isSameOrigin(request)) return new Response("Forbidden", { status: 403 });
  let body;
  try { body = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
  const name: unknown = body?.name;
  if (typeof name !== "string" || name.length < 1 || name.length > 40) return new Response("Invalid tag", { status: 400 });
  try {
    const removed = await deleteTag(name);
    if (removed === null) return new Response("Unknown tag", { status: 404 });
    return Response.json({ removed }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new Response("AI features are unavailable right now.", { status: 503 });
  }
}
