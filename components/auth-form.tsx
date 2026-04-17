"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "sign-in" | "sign-up";

export function AuthForm() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [mode, setMode] = useState<Mode>("sign-in");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setFeedback("먼저 Supabase 환경 변수를 설정해 주세요.");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setFeedback("이메일과 비밀번호를 입력해 주세요.");
      return;
    }

    if (mode === "sign-up" && !displayName.trim()) {
      setFeedback("표시할 이름을 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setFeedback("로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요.");
        setIsSubmitting(false);
        return;
      }

      router.push("/");
      router.refresh();
      setIsSubmitting(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/auth/confirm`
            : undefined,
        data: {
          display_name: displayName.trim(),
        },
      },
    });

    if (error) {
      setFeedback(error.message || "회원가입에 실패했어요. 잠시 후 다시 시도해 주세요.");
      setIsSubmitting(false);
      return;
    }

    if (data.session) {
      router.push("/");
      router.refresh();
      setIsSubmitting(false);
      return;
    }

    setFeedback("가입 요청을 보냈어요. 이메일 인증 후 다시 로그인해 주세요.");
    setIsSubmitting(false);
  };

  return (
    <div className="rounded-[36px] border border-black/10 bg-white/85 p-6 shadow-note md:p-8">
      <div className="mb-6 flex gap-3">
        <button
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            mode === "sign-in" ? "bg-ink text-white" : "bg-black/5 text-ink"
          }`}
          onClick={() => setMode("sign-in")}
          type="button"
        >
          로그인
        </button>
        <button
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            mode === "sign-up" ? "bg-ink text-white" : "bg-black/5 text-ink"
          }`}
          onClick={() => setMode("sign-up")}
          type="button"
        >
          회원가입
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "sign-up" ? (
          <input
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="방명록에 표시할 이름"
            value={displayName}
          />
        ) : null}
        <input
          className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="이메일"
          type="email"
          value={email}
        />
        <input
          className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="비밀번호"
          type="password"
          value={password}
        />
        <button
          className="w-full rounded-full bg-ink px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/45"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? mode === "sign-in"
              ? "로그인 중..."
              : "가입 중..."
            : mode === "sign-in"
              ? "로그인"
              : "회원가입"}
        </button>
        {feedback ? <p className="text-sm text-black/65">{feedback}</p> : null}
      </form>
    </div>
  );
}
