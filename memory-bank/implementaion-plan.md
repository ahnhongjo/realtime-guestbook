# Implementation Plan

## Objective

Deliver a usable first version of a realtime digital guestbook where people can submit a photo or drawing, browse entries on a post-it wall, and view live comments on each entry.

## Phase 1: Project Foundation

- Initialize or confirm Next.js + TypeScript project structure
- Install and configure Tailwind CSS
- Add Supabase client setup for browser and server usage
- Add environment variable templates
- Define shared type shapes for entries and comments
- Create `memory-bank/` documentation workflow in the repo

## Phase 2: Backend Setup

- Create `guestbook_entries` table
- Create `comments` table
- Add foreign key and useful indexes
- Configure Supabase Storage bucket for images and drawings
- Enable Realtime on relevant tables
- Add Row Level Security policies for public read/write behavior

## Phase 3: Entry Creation Screen

- Build landing page form
- Add name and short message inputs
- Add mode switch between photo upload and drawing canvas
- Implement canvas drawing with:
  - pen
  - color picker
  - erase
  - clear all
- Upload selected asset to Supabase Storage
- Insert guestbook row into database
- Redirect to wall page after success

## Phase 4: Guestbook Wall

- Build post-it board layout
- Fetch initial entries ordered by newest first
- Render cards with:
  - name
  - message
  - thumbnail
- Add slight visual rotation and varied note colors
- Subscribe to realtime entry inserts
- Update wall state without refresh

## Phase 5: Entry Detail and Live Comments

- Build detail page or modal for a single entry
- Fetch entry record and existing comments
- Render full image and message
- Build comment form
- Insert comments into database
- Subscribe to realtime comments for the selected entry
- Show new comments instantly without refresh

## Phase 6: Polish and Hardening

- Add loading and error states
- Add empty states
- Improve accessibility for forms and dialogs
- Optimize uploaded image sizing where needed
- Verify mobile responsiveness
- Clean up subscription lifecycle handling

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

Entry form works locally with image upload or drawing export.

### Milestone 2

Guestbook wall renders saved entries in post-it format.

### Milestone 3

Realtime entry creation updates the wall with no refresh.

### Milestone 4

Detail view supports live comments with no refresh.

### Milestone 5

App is visually polished and ready for deployment review.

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

## Documentation Maintenance Rule

During implementation:

- update this file when the delivery order changes
- update `architecture.md` when technical decisions evolve
- update `AGENTS.md` if collaboration rules or default stack direction change
