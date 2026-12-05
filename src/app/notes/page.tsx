import type { Metadata } from "next";

// `absolute`: the layout's title template only applies to child segments.
export const metadata: Metadata = { title: { absolute: "Dashboard · FEC Notes" } };

// Rendered by the shell in ./layout.tsx based on the pathname.
// Legacy `/notes?folder=…` / `/notes?type=…` links are redirected in src/proxy.ts.
export default function NotesDashboardPage() {
  return null;
}
