import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getViewerContext } from "@/lib/auth";

export default async function AuthPage() {
  const { user } = await getViewerContext();

  if (user) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-wall bg-cork">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="rounded-[36px] bg-[#fff8ec]/95 p-8 shadow-note">
          <p className="text-sm uppercase tracking-[0.34em] text-black/45">Auth</p>
          <h1 className="mt-4 font-display text-5xl leading-tight text-ink">
            로그인하고 내 카드와 댓글에 소유권을 연결하세요
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-black/68 sm:text-lg">
            이제 새 방명록 카드와 댓글은 로그인한 사용자에게 연결됩니다. 기존 공개
            글은 그대로 읽을 수 있고, 신규 작성만 인증이 필요해요.
          </p>
        </section>
        <section>
          <AuthForm />
        </section>
      </div>
    </main>
  );
}
