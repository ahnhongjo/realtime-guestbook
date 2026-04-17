import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { getViewerContext } from "@/lib/auth";

export async function SiteHeader() {
  const { profile, user } = await getViewerContext();

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#fbf6ec]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link className="font-display text-2xl text-ink" href="/">
          Realtime Guestbook
        </Link>
        <div className="flex items-center gap-3">
          <Link
            className="rounded-full px-4 py-2 text-sm font-semibold text-ink transition hover:bg-black/5"
            href="/guestbook"
          >
            벽면 보기
          </Link>
          {user ? (
            <>
              <div className="hidden rounded-full bg-white px-4 py-2 text-sm text-black/65 sm:block">
                {profile?.display_name ?? user.email ?? "로그인 사용자"}
              </div>
              <form action={signOutAction}>
                <button
                  className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-black hover:text-white"
                  type="submit"
                >
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <Link
              className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-black"
              href="/auth"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
