import Link from "next/link";
import { PostItWall } from "@/components/post-it-wall";
import { getGuestbookEntries } from "@/lib/data";

export default async function GuestbookPage() {
  const entries = await getGuestbookEntries();

  return (
    <main className="min-h-screen bg-wall bg-cork">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 rounded-[34px] bg-white/70 p-8 backdrop-blur-sm lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-black/45">
              Guestbook Wall
            </p>
            <h1 className="mt-3 font-display text-4xl text-ink">
              실시간으로 채워지는 포스트잇 벽면
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-8 text-black/65">
              방금 등록된 카드가 새로고침 없이 도착합니다. 마음에 드는 카드를
              눌러 상세 메시지와 댓글을 열어보세요.
            </p>
          </div>
          <Link
            className="inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
            href="/"
          >
            새 카드 남기기
          </Link>
        </header>
        <PostItWall initialEntries={entries} />
      </div>
    </main>
  );
}
