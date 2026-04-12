# AGENTS.md

## Purpose

This repository uses `AGENTS.md` and the `memory-bank/` documents as the persistent project memory for planning, architecture, and execution tracking.

## Working Agreement

- Always read `AGENTS.md` before starting meaningful work in this repository.
- Always review the relevant files in `memory-bank/` before making architectural or implementation decisions.
- Always update `AGENTS.md` and the relevant `memory-bank/` documents when plans, assumptions, architecture, or execution status change.
- Treat these documents as the shared source of truth for ongoing collaboration.

## Memory Bank Files

- `memory-bank/architecture.md`: product goals, system design, data model, realtime flow, and technical decisions
- `memory-bank/implementaion-plan.md`: phased delivery plan, milestones, priorities, and execution checklist

## Current Project

This project is a realtime digital guestbook web app where users can:

- upload a photo or draw directly on a canvas
- leave a short guestbook message with their name
- browse all entries on a post-it style board
- open each post-it to see the full image/drawing and live comments
- receive realtime updates without page refresh

## Default Stack Direction

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase Database
- Supabase Storage
- Supabase Realtime

## Documentation Rule

When implementing new features, fixing bugs, or changing scope:

- check whether `memory-bank/architecture.md` still matches the actual system
- check whether `memory-bank/implementaion-plan.md` still reflects the next best steps
- update both if the codebase direction has changed
