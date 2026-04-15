# Implementation Plan

## Objective

Deliver a usable first version of a realtime digital guestbook where people can submit a photo or drawing, browse entries on a post-it wall, and view live comments on each entry.

## Phase 1: Project Foundation

- [x] Initialize Next.js + TypeScript project structure
- [x] Install and configure Tailwind CSS
- [x] Add Supabase client setup for browser and server usage
- [x] Add environment variable templates
- [x] Define shared type shapes for entries and comments
- [x] Create `memory-bank/` documentation workflow in the repo

## Phase 2: Backend Setup

- [x] Create `guestbook_entries` table
- [x] Create `comments` table
- [x] Add foreign key and useful indexes
- [ ] Configure Supabase Storage bucket for images and drawings
- [ ] Enable Realtime on relevant tables
- [x] Add Row Level Security policies for public read/write behavior

## Phase 3: Entry Creation Screen

- [x] Build landing page form
- [x] Add name and short message inputs
- [x] Add mode switch between photo upload and drawing canvas
- [x] Implement canvas drawing with:
  - pen
  - color picker
  - erase
  - clear all
- [x] Upload selected asset to Supabase Storage
- [x] Insert guestbook row into database
- [x] Redirect to detail page after success

## Phase 4: Guestbook Wall

- [x] Build post-it board layout
- [x] Fetch initial entries ordered by newest first
- [x] Render cards with:
  - name
  - message
  - thumbnail
- [x] Add slight visual rotation and varied note colors
- [x] Subscribe to realtime entry inserts
- [x] Update wall state without refresh

## Phase 5: Entry Detail and Live Comments

- [x] Build detail page for a single entry
- [x] Fetch entry record and existing comments
- [x] Render full image and message
- [x] Build comment form
- [x] Insert comments into database
- [x] Subscribe to realtime comments for the selected entry
- [x] Show new comments instantly without refresh

## Phase 6: Polish and Hardening

- [x] Add loading and error states
- [x] Add empty states
- [ ] Improve accessibility for forms and dialogs
- [ ] Optimize uploaded image sizing where needed
- [x] Verify mobile responsiveness
- [x] Clean up subscription lifecycle handling

## Suggested File Structure

- `app/page.tsx`
- `app/guestbook/page.tsx`
- `app/guestbook/[id]/page.tsx`
- `components/guestbook-entry-form.tsx`
- `components/photo-upload-field.tsx`
- `components/drawing-canvas.tsx`
- `components/post-it-wall.tsx`
- `components/post-it-card.tsx`
- `components/entry-detail-view.tsx`
- `components/comment-form.tsx`
- `components/comment-list.tsx`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/types.ts`

## Milestones

### Milestone 1

Completed in code. Entry form works with image upload or drawing export once Supabase env and bucket are configured.

### Milestone 2

Completed in code. Guestbook wall renders saved entries in post-it format.

### Milestone 3

Completed in code. Realtime entry creation updates the wall with no refresh when table replication is enabled in Supabase.

### Milestone 4

Completed in code. Detail view supports live comments with no refresh when comments table replication is enabled in Supabase.

### Milestone 5

Partially complete. Core UX is in place; remaining work is Supabase dashboard setup, accessibility review, and upload optimization.

## Acceptance Criteria

- Users can submit an entry with a photo or drawing.
- Submitted entries appear on the guestbook wall.
- New entries appear in realtime for connected users.
- Clicking an entry opens a detail experience.
- Comments appear in realtime for connected users.
- Core flows work on both desktop and mobile.

## Risks and Watchouts

- Canvas export and upload flow may need careful async error handling.
- Realtime subscriptions can duplicate updates if cleanup is missed.
- Public write access requires deliberate validation and RLS policy review.
- Large uploaded files may hurt responsiveness without compression or limits.
- Next.js build succeeds locally, but production readiness still depends on correct `.env.local`, storage bucket creation, and Realtime enablement in Supabase.

## Documentation Maintenance Rule

During implementation:

- update this file when the delivery order changes
- update `architecture.md` when technical decisions evolve
- update `AGENTS.md` if collaboration rules or default stack direction change
