"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GuestbookEntry } from "@/lib/types";
import { PostItCard } from "@/components/post-it-card";

type PostItWallProps = {
  initialEntries: GuestbookEntry[];
};

export function PostItWall({ initialEntries }: PostItWallProps) {
  const [entries, setEntries] = useState(initialEntries);

  useEffect(() => {
    const supabase = createClient();

    if (!supabase) {
      return;
    }

    const channel = supabase
      .channel("guestbook-entries")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "guestbook_entries",
        },
        (payload) => {
          const next = payload.new as GuestbookEntry;
          setEntries((current) => {
            if (current.some((entry) => entry.id === next.id)) {
              return current;
            }

            return [next, ...current];
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  if (!entries.length) {
    return (
      <div className="rounded-[32px] border border-dashed border-black/15 bg-white/55 p-10 text-center text-black/60">
        아직 카드가 없어요. 첫 번째 메시지를 남겨 벽면을 채워보세요.
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => (
        <PostItCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
