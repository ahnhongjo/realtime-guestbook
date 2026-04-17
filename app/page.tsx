import Link from "next/link";
import { GuestbookEntryForm } from "@/components/guestbook-entry-form";
import { getViewerContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/shared";

export default async function HomePage() {
  const { profile, user } = await getViewerContext();

  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 bg-cork opacity-70" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-6 rounded-[36px] bg-white/60 p-8 backdrop-blur-sm lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.34em] text-black/45">
              Realtime Digital Guestbook
            </p>
            <h1 className="mt-4 font-display text-5xl leading-tight text-ink sm:text-6xl">
              사진과 손그림이 포스트잇처럼 쌓이는 따뜻한 방명록
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-black/68 sm:text-lg">
              방문자는 사진을 올리거나 캔버스에 그림을 그리고, 짧은 메시지를 남긴
              뒤 실시간으로 벽면에 나타나는 카드를 함께 감상할 수 있어요.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
              href="/guestbook"
            >
              전체 벽면 보기
            </Link>
          </div>
        </header>

        {!isSupabaseConfigured() ? (
          <section className="mt-8 rounded-[28px] border border-amber-800/15 bg-[#fff7d9] p-5 text-sm leading-7 text-[#6d5327]">
            `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`,
            `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_BUCKET` 값을
            채우면 실제 업로드/저장/실시간 기능이 바로 연결됩니다.
          </section>
        ) : null}

        <section className="mt-8">
          <GuestbookEntryForm
            initialName={profile?.display_name ?? ""}
            isAuthenticated={Boolean(user)}
          />
        </section>
      </div>
    </main>
  );
}
