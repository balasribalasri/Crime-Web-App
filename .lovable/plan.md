# CrimeWatch Pro – Build Plan

A production-ready area-based crime reporting and alert system. First registered user becomes admin automatically. In-app realtime notifications (browser push deferred).

## Stack
- TanStack Start + React + Tailwind + shadcn (already scaffolded)
- Lovable Cloud (Postgres + Auth + Storage + Realtime) — replaces MongoDB/Express/JWT/Socket.IO
- Google Maps connector — Crime Map with markers
- Email/password auth + Google OAuth

## Database Schema (Postgres via migration)

**profiles** (1:1 with auth.users)
- id (uuid, PK, references auth.users)
- full_name, phone, email, address, area, city, state, created_at

**user_roles** (separate table; enum app_role = 'admin' | 'user')
- id, user_id, role, unique(user_id, role)
- `has_role(uuid, app_role)` security-definer fn

**crime_reports**
- id, user_id, reporter_name, title, crime_type, description, location, area, city, date_time, image_url, video_url, status ('pending'|'approved'|'rejected'), latitude, longitude, created_at

**notifications**
- id, user_id, report_id, message, area, is_read, created_at

**Storage bucket**: `crime-evidence` (public read), used for photo + video uploads.

**RLS**: users manage own profile/reports/notifications; admins (via `has_role`) read/update all reports; approved reports readable by all authenticated users in the same area; auto-promote first signup to admin via trigger.

**Trigger**: on signup → insert profile from metadata; if no admin exists, grant admin role.
**Trigger**: on report status → 'approved' → insert notifications for every user in the same area.

## Server Functions (createServerFn)
- `approveReport` / `rejectReport` (admin-only, geocodes location via Google Maps if lat/lng missing)
- `getMapMarkers` (approved reports with coords)
- `geocodeAddress` helper (Google Maps gateway)

## Routes
Public:
- `/auth` — login / register / forgot password (tabs)

Protected (`_authenticated/`):
- `/` — Dashboard (4 stat cards + recent alerts feed)
- `/report` — submit crime form with photo/video upload
- `/alerts` — approved crime alerts feed, search + area/type filters
- `/notifications` — list, mark read, delete; realtime
- `/map` — Google Map with markers
- `/my-reports` — table of user's reports + status
- `/profile` — view/edit profile
- `/admin` — admin-only: pending/approved/rejected tabs, approve/reject actions

## UI Shell
- Sidebar (shadcn) with all menu items + active state
- Header with notification bell (unread count, realtime)
- Toast on new notification

## Realtime
- Subscribe to `notifications` table filtered by `user_id = current user` → update bell + dashboard + toast instantly.

## Design
Dark security-ops theme: deep slate background, amber/red accent for alerts, mono headings for stat cards. Custom tokens in `src/styles.css`.

## Build order
1. Enable Lovable Cloud + Google Maps connector
2. Migration: tables, RLS, triggers, storage bucket
3. Auth page + profile-aware signup
4. Sidebar shell + protected layout already managed
5. Dashboard, Report form, Alerts, Notifications, Map, My Reports, Profile, Admin
6. Realtime wiring + sitemap/robots
