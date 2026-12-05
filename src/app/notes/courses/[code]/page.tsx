import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `${decodeURIComponent(code)} Files` };
}

// Rendered by the shell in ../../layout.tsx based on the pathname.
export default function NotesCourseFilesPage() {
  return null;
}
