import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-wall px-4">
      <div className="max-w-lg rounded-[32px] bg-white/80 p-8 text-center shadow-note">
        <p className="text-sm uppercase tracking-[0.3em] text-black/45">Not Found</p>
        <h1 className="mt-4 font-display text-4xl text-ink">
          요청한 방명록 카드를 찾지 못했어요
        </h1>
        <p className="mt-4 text-base leading-8 text-black/65">
          카드가 삭제되었거나 아직 데이터베이스에 연결되지 않았을 수 있어요.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
          href="/guestbook"
        >
          벽면으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
