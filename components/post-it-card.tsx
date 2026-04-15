import Image from "next/image";
import Link from "next/link";
import { GuestbookEntry } from "@/lib/types";
import { cn, formatTime, randomNoteColor, randomRotation } from "@/lib/utils";

type PostItCardProps = {
  entry: GuestbookEntry;
};

export function PostItCard({ entry }: PostItCardProps) {
  return (
    <Link
      className={cn(
        "group relative flex min-h-[280px] flex-col rounded-[28px] p-5 shadow-note transition duration-300 hover:-translate-y-1",
        randomNoteColor(entry.id),
        randomRotation(entry.id),
      )}
      href={`/guestbook/${entry.id}`}
    >
      <div className="absolute left-1/2 top-3 h-8 w-20 -translate-x-1/2 rounded-full bg-white/35 blur-md" />
      <div className="relative mb-4 overflow-hidden rounded-[22px] border border-black/10 bg-white/40">
        <Image
          alt={`${entry.name} entry`}
          className="aspect-[4/3] h-auto w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          height={320}
          src={entry.asset_url}
          unoptimized
          width={420}
        />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between gap-3 text-sm text-black/60">
          <span className="truncate font-semibold text-ink">{entry.name}</span>
          <span>{formatTime(entry.created_at)}</span>
        </div>
        <p className="line-clamp-4 text-base leading-7 text-ink">{entry.message}</p>
        <span className="mt-4 inline-flex w-fit rounded-full bg-white/55 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-ink">
          {entry.asset_type}
        </span>
      </div>
    </Link>
  );
}
