export type AssetType = "photo" | "drawing";

export type GuestbookEntry = {
  id: string;
  user_id: string | null;
  name: string;
  message: string;
  asset_type: AssetType;
  asset_url: string;
  storage_path: string | null;
  created_at: string;
};

export type Comment = {
  id: string;
  entry_id: string;
  user_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
};

export type EntryInsert = Pick<
  GuestbookEntry,
  "user_id" | "name" | "message" | "asset_type" | "asset_url" | "storage_path"
>;

export type CommentInsert = Pick<Comment, "entry_id" | "user_id" | "author_name" | "content">;
