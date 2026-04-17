import { notFound } from "next/navigation";
import { EntryDetailView } from "@/components/entry-detail-view";
import { getViewerContext } from "@/lib/auth";
import { getComments, getGuestbookEntry } from "@/lib/data";

type EntryPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EntryPage({ params }: EntryPageProps) {
  const { id } = await params;
  const entry = await getGuestbookEntry(id);
  const { profile, user } = await getViewerContext();

  if (!entry) {
    notFound();
  }

  const comments = await getComments(id);

  return (
    <main className="min-h-screen bg-wall bg-cork">
      <EntryDetailView
        comments={comments}
        entry={entry}
        initialCommentAuthorName={profile?.display_name ?? ""}
        isAuthenticated={Boolean(user)}
      />
    </main>
  );
}
