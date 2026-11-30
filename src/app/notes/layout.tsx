import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import NotesShell from "./_components/NotesShell";

export const metadata: Metadata = {
  title: {
    template: "%s · FEC Notes",
    default: "Notes & Questions · FEC",
  },
  description: "Lecture notes, question papers and course resources for FEC students.",
};

/**
 * The Notes portal shell (sidebar, header, dialogs, loaded data, auth) lives
 * in this layout so it persists across every /notes/* route. Each child page
 * only declares its URL + metadata; the shell derives which view to render
 * from the pathname, so the URL is the single source of truth.
 */
export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-[#f3f5f6] dark:bg-[#071412] text-foreground dark:text-teal-50">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <span className="text-sm font-semibold text-muted-foreground">Loading Notes Dashboard...</span>
          </div>
        </div>
      }
    >
      <NotesShell>{children}</NotesShell>
    </Suspense>
  );
}
