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
  - name input
  - short message textarea
  - photo upload mode
  - drawing canvas mode with pen, color picker, eraser, and clear action
- Guestbook wall includes:
  - server-rendered initial fetch
  - realtime insert subscription for new entries
  - post-it card styling with deterministic color and rotation variance
- Entry detail includes:
  - full-size asset display
  - comment form
  - realtime comment insert subscription
- Supabase setup currently expects:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SUPABASE_BUCKET`
- SQL bootstrap migration lives at `supabase/migrations/0001_initial_guestbook.sql`

## Key Components

- `GuestbookEntryForm`
- `PhotoUploadField`
- `DrawingCanvas`
- `PostItWall`
- `PostItCard`
- `EntryDetailView`
- `CommentList`
- `CommentForm`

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

## Non-Goals For Initial Version

- Authentication
- Admin moderation panel
- Entry editing and deletion UI
- Rich drawing tools beyond basic pen workflow

## Open Decisions

- Whether uploaded assets should remain publicly readable or move to signed URLs
- Whether comments should support avatars or stay text-only
- Whether image compression or thumbnail generation should be added before upload
