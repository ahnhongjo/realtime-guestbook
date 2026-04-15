"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Comment } from "@/lib/types";
import { formatTime } from "@/lib/utils";

type CommentListProps = {
  entryId: string;
  initialComments: Comment[];
};

export function CommentList({ entryId, initialComments }: CommentListProps) {
  const [comments, setComments] = useState(initialComments);

  useEffect(() => {
    const supabase = createClient();

    if (!supabase) {
      return;
    }

    const channel = supabase
      .channel(`comments:${entryId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `entry_id=eq.${entryId}`,
        },
        (payload) => {
          const next = payload.new as Comment;
          setComments((current) => {
            if (current.some((comment) => comment.id === next.id)) {
              return current;
            }

            return [...current, next];
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [entryId]);

  if (!comments.length) {
    return (
      <div className="rounded-3xl border border-dashed border-black/15 bg-white/60 p-6 text-sm text-black/60">
        아직 댓글이 없어요. 가장 먼저 감상을 남겨보세요.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <article
          key={comment.id}
          className="rounded-3xl border border-black/10 bg-white/75 p-5 shadow-sm"
        >
          <div className="mb-2 flex items-center justify-between gap-4 text-sm">
            <strong className="text-ink">{comment.author_name}</strong>
            <span className="text-black/50">{formatTime(comment.created_at)}</span>
          </div>
          <p className="text-sm leading-6 text-ink">{comment.content}</p>
        </article>
      ))}
    </div>
  );
}
