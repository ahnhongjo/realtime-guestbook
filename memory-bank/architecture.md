# Architecture

## Product Summary

Build a realtime digital guestbook application with two main user flows:

1. Users create a guestbook entry by uploading a photo or drawing on a canvas.
2. Users browse all submitted entries on a post-it style wall and open each entry to see the image plus live comments.

The experience should feel warm, exhibition-like, and collaborative rather than administrative.

## Core User Journey

### Entry Creation

- User opens the landing page.
- User enters a name or nickname.
- User writes a short guestbook message.
- User either:
  - uploads a photo, or
  - creates a drawing on a canvas
- User submits the entry.
- App stores the asset in Supabase Storage and persists metadata in the database.
- User is redirected to the guestbook wall.

### Guestbook Wall

- App displays entries as post-it notes attached to a visual wall.
- Each card shows author name, short message, and a thumbnail.
- Newly created entries appear in realtime without refresh.

### Entry Detail

- User clicks a post-it note.
- App opens a detail view as a page or modal.
- The full image/drawing is shown.
- A live comment thread is shown.
- New comments appear in realtime without refresh.

## Proposed Technical Stack

- Framework: Next.js App Router
- UI: React + TypeScript
- Styling: Tailwind CSS
- Backend platform: Supabase
- Realtime: Supabase Realtime channel subscriptions
- File storage: Supabase Storage
- Drawing surface: HTML Canvas

## High-Level System Design

### Frontend

- `app/page.tsx`
  - landing page with entry form
  - photo upload and drawing toggle
- `app/guestbook/page.tsx`
  - post-it board view
- `app/guestbook/[id]/page.tsx`
  - full page entry detail view with comment stream

### Backend Services

- Supabase Postgres for structured guestbook and comment records
- Supabase Storage for uploaded photos and exported canvas images
- Supabase Realtime for live insert/update events

## Data Model

### `guestbook_entries`

- `id`: uuid primary key
- `name`: text
- `message`: text
- `asset_type`: text
  - expected values: `photo` or `drawing`
- `asset_url`: text
- `created_at`: timestamptz

### `comments`

- `id`: uuid primary key
- `entry_id`: uuid foreign key to `guestbook_entries.id`
- `author_name`: text
- `content`: text
- `created_at`: timestamptz

## Storage Strategy

- Create one bucket for guestbook assets, for example `guestbook-assets`.
- Uploaded photos are stored directly in the bucket.
- Canvas drawings are exported to an image format such as PNG, converted to `Blob`, and uploaded to the same bucket.
- Current implementation stores a public URL generated from the bucket path.
- If a private bucket strategy is adopted later, the detail and wall views should switch to signed URL generation.

## Realtime Design

### Wall Updates

- Subscribe to inserts on `guestbook_entries`.
- Append or prepend new entries to the wall state when created.
- Optionally listen for updates if editing is added later.

### Comment Updates

- Subscribe to inserts on `comments` filtered by `entry_id`.
- Merge new comments into the visible thread in timestamp order.
- Clean up channel subscriptions on component unmount or route change.

## UI Direction

- Warm, tactile exhibition aesthetic
- Post-it note cards with slight rotation variance
- Soft wall or cork-board inspired background
- Friendly typography and clear call-to-action on the first screen
- Mobile-first layout with strong desktop presentation

## Current Implementation Snapshot

- Landing page includes:
  - auth-aware name input
  - short message textarea
  - photo upload mode
  - drawing canvas mode with pen, color picker, eraser, and clear action
  - sign-in requirement for new writes
- Guestbook wall includes:
  - server-rendered initial fetch
  - realtime insert subscription for new entries
  - post-it card styling with deterministic color and rotation variance
- Entry detail includes:
  - full-size asset display
  - comment form
  - realtime comment insert subscription
  - sign-in requirement for new comments
- Authentication includes:
  - email/password sign in
  - email/password sign up
  - sign out
  - sticky session-aware header
- Supabase setup currently expects:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SUPABASE_BUCKET`
- SQL migrations live at:
  - `supabase/migrations/0001_initial_guestbook.sql`
  - `supabase/migrations/0002_auth_ownership.sql`

## Key Components

- `GuestbookEntryForm`
- `PhotoUploadField`
- `DrawingCanvas`
- `PostItWall`
- `PostItCard`
- `EntryDetailView`
- `CommentList`
- `CommentForm`
- `AuthForm`
- `SiteHeader`

## State and Data Fetching

- Use server components for initial page data where helpful.
- Use client components for canvas, uploads, and realtime subscriptions.
- Keep realtime state localized to wall and detail views.
- Prefer simple composition over premature global state.

## Validation and UX Rules

- Entry submission requires:
  - name
  - message
  - at least one asset source
- Comment submission requires:
  - author name
  - comment content
- Show loading, success, and failure states.
- Prevent duplicate submits during upload.

## Security and Data Integrity

- Add Row Level Security policies aligned with public guestbook behavior.
- Restrict storage uploads to expected file types and size limits where possible.
- Sanitize and validate user inputs.
- Prefer server-side helpers for sensitive storage/database operations if needed.

## Authentication and Authorization Direction

### Current State

- The app now supports Supabase Auth email/password sessions in server and client contexts.
- New entry creation and comment creation require an authenticated user and persist `user_id`.
- Public reads remain enabled for wall and detail pages so the guestbook is still browseable without login.
- Uploaded assets still render through public URLs for compatibility, while upload/update/delete rules are restricted to authenticated user-owned path prefixes.
- Legacy rows without `user_id` remain readable.

### Target State

- Authenticate users with Supabase Auth and keep the session available in server and client contexts.
- Associate every guestbook entry and comment with a stable owner identifier from `auth.users`.
- Separate profile-style display metadata from authorization metadata.
- Move write authorization from "any anonymous client" to "authenticated owner only".
- Keep public read access for the wall and detail pages unless product direction changes.
- Long term, move storage from public URLs to private bucket plus signed URL generation.

### Recommended Data Model Changes

#### `profiles`

- `id`: uuid primary key references `auth.users(id)` on delete cascade
- `display_name`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

#### `guestbook_entries`

- add `user_id`: uuid references `auth.users(id)`
- add `storage_path`: text
- keep `name` temporarily for backward compatibility during migration
- keep `asset_url` temporarily while moving to signed URL reads
- later rename or deprecate `name` in favor of server-resolved display name from `profiles`

#### `comments`

- add `user_id`: uuid references `auth.users(id)`
- keep `author_name` temporarily for backward compatibility during migration
- later read display names from `profiles` for authenticated users

### Recommended Authorization Model

- `guestbook_entries`
  - `select`: public if the guestbook remains publicly viewable
  - `insert`: authenticated users only, `auth.uid() = user_id`
  - `update/delete`: owner only, `auth.uid() = user_id`
- `comments`
  - `select`: public if comments remain public
  - `insert`: authenticated users only, `auth.uid() = user_id`
  - `update/delete`: owner only, optionally admin later
- `profiles`
  - `select`: public or authenticated depending on exposure choice
  - `insert/update`: self only, `auth.uid() = id`
- Storage bucket
  - current implementation keeps the bucket public for read compatibility
  - upload path pattern: `users/{auth.uid()}/{filename}`
  - storage policies should allow writes only inside the caller's own prefix

### Application Changes Required For Auth

- Add auth entry points:
  - sign in
  - sign up
  - sign out
  - optional social login later
- Add session-aware server helper usage and route-level session checks where writes occur.
- Keep client writes protected through authenticated Supabase sessions and RLS.
- Replace raw public asset URLs with `storage_path` plus signed URL generation on read in a later hardening pass.
- Update realtime subscriptions to account for RLS under authenticated sessions.
- Update TypeScript models to include ownership and profile-derived display fields.

### Migration Strategy

#### Phase A: Prepare Without Breaking Current UX

- Add `profiles`, `guestbook_entries.user_id`, `guestbook_entries.storage_path`, and `comments.user_id` as nullable first.
- Backfill `storage_path` for existing rows when derivable from current public URL.
- Keep existing public read policies and existing columns so current UI continues to work.

#### Phase B: Introduce Auth In Parallel

- Enable Supabase Auth in the app shell and create profile bootstrap behavior.
- Route new entry/comment creation through authenticated flows only.
- Write `user_id` and `storage_path` for all new records.
- Keep legacy anonymous records readable.

#### Phase C: Tighten Authorization

- Replace public insert policies with authenticated owner-bound policies.
- Optionally move bucket access from public reads to private bucket plus signed URL generation.
- Migrate UI reads from `asset_url` to signed URLs derived from `storage_path` when storage privacy is tightened.

#### Phase D: Clean Up Legacy Fields

- After all records are backfilled and UI no longer depends on legacy public fields, make `user_id` and `storage_path` non-null.
- Decide whether `name` and `author_name` remain as snapshot fields or are removed in favor of `profiles.display_name`.
- Remove obsolete public storage assumptions from the codebase and docs.

## Non-Goals For Initial Version

- Admin moderation panel
- Entry editing and deletion UI
- Rich drawing tools beyond basic pen workflow

## Open Decisions

- Whether uploaded assets should remain publicly readable or move to signed URLs
- Whether comments should support avatars or stay text-only
- Whether image compression or thumbnail generation should be added before upload
- Whether guestbook reading stays public after authentication is introduced
- Whether display names should be snapshotted per entry/comment or always resolved from `profiles`
