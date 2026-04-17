"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();

    if (!supabase) {
      return;
    }

    setIsPending(true);
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
    setIsPending(false);
  };

  return (
    <button
      className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      disabled={isPending}
      onClick={handleSignOut}
      type="button"
    >
      {isPending ? "로그아웃 중..." : "로그아웃"}
    </button>
  );
}
