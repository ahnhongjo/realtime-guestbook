export type AssetType = "photo" | "drawing";

export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  asset_type: AssetType;
  asset_url: string;
  created_at: string;
};

export type Comment = {
  id: string;
  entry_id: string;
  author_name: string;
  content: string;
  created_at: string;
};

export type EntryInsert = Pick<
  GuestbookEntry,
  "name" | "message" | "asset_type" | "asset_url"
>;

export type CommentInsert = Pick<Comment, "entry_id" | "author_name" | "content">;
