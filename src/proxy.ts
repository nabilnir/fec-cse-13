import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { legacyNotesRedirect } from "@/lib/notesRoutes";

/**
 * Before the Notes portal had real routes, everything lived on `/notes` and
 * links looked like `/notes?folder=<id>` (folder share links) or
 * `/notes?type=notes`. Redirect those to their new URLs with a proper HTTP
 * redirect, before any rendering happens.
 */
export function proxy(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const target = legacyNotesRedirect(params);
  if (!target) return NextResponse.next();
  return NextResponse.redirect(new URL(target, request.url));
}

export const config = {
  // Only the bare /notes entry point can carry legacy query params.
  matcher: "/notes",
};
