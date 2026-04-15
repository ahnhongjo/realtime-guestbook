import { Comment, GuestbookEntry } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

export async function getGuestbookEntries() {
  const supabase = await createClient();

  if (!supabase) {
    return [] as GuestbookEntry[];
  }

  const { data, error } = await supabase
    .from("guestbook_entries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load entries", error);
    return [] as GuestbookEntry[];
  }

  return data satisfies GuestbookEntry[];
}

export async function getGuestbookEntry(id: string) {
  const supabase = await createClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("guestbook_entries")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Failed to load entry", error);
    return null;
  }

  return data as GuestbookEntry;
}

export async function getComments(entryId: string) {
  const supabase = await createClient();

  if (!supabase) {
    return [] as Comment[];
  }

  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("entry_id", entryId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load comments", error);
    return [] as Comment[];
  }

  return data satisfies Comment[];
}
