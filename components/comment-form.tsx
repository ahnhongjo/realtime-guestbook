"use client";

import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CommentFormProps = {
  entryId: string;
};

export function CommentForm({ entryId }: CommentFormProps) {
  const [authorName, setAuthorName] = useState("");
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

    if (!authorName.trim() || !content.trim()) {
      setFeedback("이름과 댓글을 모두 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const { error } = await supabase.from("comments").insert({
      entry_id: entryId,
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
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <input
          className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          placeholder="이름 또는 닉네임"
          value={authorName}
          onChange={(event) => setAuthorName(event.target.value)}
        />
        <input
          className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
          placeholder="작품이나 메시지에 대한 감상을 남겨주세요"
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/50"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "등록 중..." : "댓글 남기기"}
        </button>
        {feedback ? <p className="text-sm text-black/60">{feedback}</p> : null}
      </div>
    </form>
  );
}
