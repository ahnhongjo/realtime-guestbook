import { cache } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type ViewerProfile = {
  id: string;
  display_name: string;
};

export type ViewerContext = {
  user: User | null;
  profile: ViewerProfile | null;
};

export const getViewerContext = cache(async (): Promise<ViewerContext> => {
  const supabase = await createClient();

  if (!supabase) {
    return {
      user: null,
      profile: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      user: null,
      profile: null,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    profile,
  };
});
