"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type CommentFormProps = {
  entryId: string;
  initialAuthorName: string;
  isAuthenticated: boolean;
};

export function CommentForm({
  entryId,
  initialAuthorName,
  isAuthenticated,
}: CommentFormProps) {
  const [authorName, setAuthorName] = useState(initialAuthorName);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setFeedback("먼저 Supabase 환경 변수를 설정해 주세요.");
      return;
    }

    if (!isAuthenticated) {
      setFeedback("댓글을 남기려면 먼저 로그인해 주세요.");
      return;
    }

    if (!authorName.trim() || !content.trim()) {
      setFeedback("이름과 댓글을 모두 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setFeedback("세션을 확인하지 못했어요. 다시 로그인해 주세요.");
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from("comments").insert({
      entry_id: entryId,
      user_id: user.id,
      author_name: authorName.trim(),
      content: content.trim(),
    });

    setIsSubmitting(false);

    if (error) {
      setFeedback("댓글 저장에 실패했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setAuthorName("");
    setContent("");
    setFeedback("댓글이 등록되었어요.");
  };

  return (
    <form className="space-y-4 rounded-[32px] bg-[#f4ead8] p-6" onSubmit={handleSubmit}>
      {!isAuthenticated ? (
        <div className="rounded-3xl border border-amber-900/10 bg-[#fff3d8] px-4 py-4 text-sm leading-7 text-[#6d5327]">
          댓글을 남기려면 먼저 로그인해 주세요.
          {" "}
          <Link className="font-semibold underline underline-offset-4" href="/auth">
            인증 페이지로 이동
          </Link>
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <input
          className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          disabled={!isAuthenticated}
          placeholder="이름 또는 닉네임"
          value={authorName}
          onChange={(event) => setAuthorName(event.target.value)}
        />
        <input
          className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          disabled={!isAuthenticated}
          placeholder="작품이나 메시지에 대한 감상을 남겨주세요"
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/50"
          disabled={isSubmitting || !isAuthenticated}
          type="submit"
        >
          {isSubmitting ? "등록 중..." : "댓글 남기기"}
        </button>
        {feedback ? <p className="text-sm text-black/60">{feedback}</p> : null}
      </div>
    </form>
  );
}
