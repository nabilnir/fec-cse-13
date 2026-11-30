/**
 * lib/notesRoutes.ts
 * Single source of truth for the Notes portal URL structure.
 *
 * Every view of the portal has its own URL, so refresh, back/forward and
 * link sharing work everywhere:
 *
 *   /notes                          → dashboard
 *   /notes/calendar                 → calendar
 *   /notes/settings                 → settings
 *   /notes/courses                  → course list (for ?sem=N)
 *   /notes/courses/:code            → files filtered by a course
 *   /notes/files                    → file browser (root directory)
 *   /notes/files/:folderId          → file browser inside a folder
 *
 * Query params:
 *   sem=1..8   selected semester (kept across navigation)
 *   title=…    disambiguates courses that share a code (e.g. CSE-4XXX electives)
 *   type=…     initial resource-type filter for the file browser
 *
 * This module is framework-free so it can be used by server pages,
 * client components and tests alike.
 */

export const NOTES_BASE = "/notes";

export type NotesView = "dashboard" | "calendar" | "courses" | "files" | "settings";

export interface NotesRoute {
  /** Which view the content panel renders. */
  view: NotesView;
  /** Which top-level section the URL belongs to (course files live under "courses"). */
  section: NotesView;
  folderId: string | null;
  courseCode: string | null;
}

export type NotesTarget =
  | { view: "dashboard" | "calendar" | "courses" | "settings" }
  | { view: "files"; folderId?: string | null }
  | { view: "course"; courseCode: string; courseTitle?: string | null };

export interface NotesQuery {
  sem?: number | null;
  type?: ResourceType | null;
}

// ─── Semesters ────────────────────────────────────────────────────

export const SEMESTERS = [
  { number: 1, label: "1st Year 1st Semester", year: "1st Year" },
  { number: 2, label: "1st Year 2nd Semester", year: "1st Year" },
  { number: 3, label: "2nd Year 3rd Semester", year: "2nd Year" },
  { number: 4, label: "2nd Year 4th Semester", year: "2nd Year" },
  { number: 5, label: "3rd Year 5th Semester", year: "3rd Year" },
  { number: 6, label: "3rd Year 6th Semester", year: "3rd Year" },
  { number: 7, label: "4th Year 7th Semester", year: "4th Year" },
  { number: 8, label: "4th Year 8th Semester", year: "4th Year" },
] as const;

export type SemesterLabel = (typeof SEMESTERS)[number]["label"];

export function semesterLabelFromParam(value: string | null | undefined): SemesterLabel | null {
  if (!value) return null;
  const n = Number(value);
  return SEMESTERS.find((s) => s.number === n)?.label ?? null;
}

export function semesterNumberFromLabel(label: string | null | undefined): number | null {
  if (!label) return null;
  return SEMESTERS.find((s) => s.label === label)?.number ?? null;
}

// ─── Resource types ───────────────────────────────────────────────

export const RESOURCE_TYPES = ["Notes", "Questions", "Hand Note", "Others Campus Note"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

/**
 * Accepts both the canonical value ("Hand Note") and friendly slugs used in
 * links ("notes", "questions", "hand-note", "others").
 */
export function normalizeResourceType(value: string | null | undefined): ResourceType | null {
  if (!value) return null;
  const v = value.trim().toLowerCase().replace(/[\s_]+/g, "-");
  switch (v) {
    case "notes":
    case "note":
      return "Notes";
    case "questions":
    case "question":
      return "Questions";
    case "hand-note":
    case "hand-notes":
      return "Hand Note";
    case "others":
    case "others-campus-note":
    case "others-campus-notes":
      return "Others Campus Note";
    default:
      return null;
  }
}

// ─── Parsing ──────────────────────────────────────────────────────

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseNotesPath(pathname: string | null | undefined): NotesRoute {
  const dashboard: NotesRoute = { view: "dashboard", section: "dashboard", folderId: null, courseCode: null };
  if (!pathname) return dashboard;

  const path = pathname.split(/[?#]/)[0];
  if (path !== NOTES_BASE && !path.startsWith(`${NOTES_BASE}/`)) return dashboard;

  const [section, param] = path
    .slice(NOTES_BASE.length)
    .split("/")
    .filter(Boolean)
    .map(safeDecode);

  switch (section) {
    case undefined:
      return dashboard;
    case "calendar":
    case "settings":
      return { view: section, section, folderId: null, courseCode: null };
    case "courses":
      return param
        ? { view: "files", section: "courses", folderId: null, courseCode: param }
        : { view: "courses", section: "courses", folderId: null, courseCode: null };
    case "files":
      return { view: "files", section: "files", folderId: param ?? null, courseCode: null };
    default:
      return dashboard;
  }
}

// ─── Building ─────────────────────────────────────────────────────

export function buildNotesHref(target: NotesTarget, query: NotesQuery = {}): string {
  let path: string;
  const params = new URLSearchParams();

  switch (target.view) {
    case "dashboard":
      path = NOTES_BASE;
      break;
    case "files":
      path = target.folderId
        ? `${NOTES_BASE}/files/${encodeURIComponent(target.folderId)}`
        : `${NOTES_BASE}/files`;
      break;
    case "course":
      path = `${NOTES_BASE}/courses/${encodeURIComponent(target.courseCode)}`;
      if (target.courseTitle) params.set("title", target.courseTitle);
      break;
    default:
      path = `${NOTES_BASE}/${target.view}`;
  }

  if (query.sem && SEMESTERS.some((s) => s.number === query.sem)) {
    params.set("sem", String(query.sem));
  }
  if (query.type) params.set("type", query.type);

  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/**
 * Maps URLs from the old single-route portal (`/notes?folder=…`,
 * `/notes?type=…`) onto the new routes. Returns null when no redirect is
 * needed.
 */
export function legacyNotesRedirect(
  searchParams: Record<string, string | string[] | undefined>
): string | null {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const folder = first(searchParams.folder);
  const type = normalizeResourceType(first(searchParams.type));
  const semLabel = semesterLabelFromParam(first(searchParams.sem));
  const sem = semesterNumberFromLabel(semLabel);

  if (folder) return buildNotesHref({ view: "files", folderId: folder }, { sem });
  if (type) return buildNotesHref({ view: "files" }, { sem, type });
  return null;
}
