import Image from "next/image";
import Link from "next/link";
import { Comment, GuestbookEntry } from "@/lib/types";
import { CommentForm } from "@/components/comment-form";
import { CommentList } from "@/components/comment-list";
import { formatTime } from "@/lib/utils";

type EntryDetailViewProps = {
  entry: GuestbookEntry;
  comments: Comment[];
  isAuthenticated: boolean;
  initialCommentAuthorName: string;
};

export function EntryDetailView({
  comments,
  entry,
  initialCommentAuthorName,
  isAuthenticated,
}: EntryDetailViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        className="mb-8 inline-flex rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-ink transition hover:bg-white"
        href="/guestbook"
      >
        벽면으로 돌아가기
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[36px] bg-[#fff8ec] p-6 shadow-note">
          <div className="overflow-hidden rounded-[28px] border border-black/10 bg-white">
            <Image
              alt={`${entry.name} asset`}
              className="h-auto w-full object-cover"
              height={760}
              src={entry.asset_url}
              unoptimized
              width={980}
            />
          </div>
        </section>
        <section className="space-y-6">
          <div className="rounded-[36px] bg-white/80 p-8 shadow-note">
            <div className="mb-3 flex items-center justify-between gap-4 text-sm text-black/55">
              <span className="rounded-full bg-[#f4ead8] px-3 py-1 font-semibold uppercase tracking-[0.24em] text-ink">
                {entry.asset_type}
              </span>
              <span>{formatTime(entry.created_at)}</span>
            </div>
            <h1 className="font-display text-3xl text-ink">{entry.name}</h1>
            <p className="mt-4 text-base leading-8 text-ink">{entry.message}</p>
          </div>
          <CommentForm
            entryId={entry.id}
            initialAuthorName={initialCommentAuthorName}
            isAuthenticated={isAuthenticated}
          />
          <CommentList entryId={entry.id} initialComments={comments} />
        </section>
      </div>
    </div>
  );
}
