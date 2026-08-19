# EventShare — Multi-Event Photo & Video Sharing Platform

Built following the architectural patterns of the reference project
(`SergioEllieh/Wedding-Invitation-Card`: Next.js App Router, TypeScript,
Supabase with a service-role server client, Tailwind, slug-collision
handling), generalized from a single hard-coded wedding into a multi-tenant
SaaS platform.

## Architecture summary

**Route structure**
- `/event/[slug]` — public guest-facing event page (theme-driven)
- `/api/events/[slug]/media` — public media list (GET) + guest upload (POST)
- `/admin` and `/admin/events/[id]/*` — event owner dashboard (dashboard,
  edit, media moderation, QR, settings)
- `/developer` and `/developer/events/*` — platform owner dashboard
  (overview, event list, create, per-event detail incl. **theme change**
  and admin assignment)
- `/api/admin/*` and `/api/developer/*` — mirror the page structure

**Roles** — `profiles.role` is `developer` or `event_admin`.
`src/lib/auth/roles.ts` has the only two functions that gate access:
`requireDeveloper()` and `requireEventAccess(eventId)`. Every admin/developer
page and API route calls one of these before touching data — enforcement is
server-side, not "hide the button."

**Theme system** — `src/themes/<key>/` each implement `ThemeDefinition`
(`src/themes/types.ts`): a `Hero`, `GallerySection` wrapper, `UploadCta`, and
a `tokens.css` of `--eh-*` CSS variables. Shared components (`Gallery`,
`MediaGrid`, `Lightbox`, `UploadModal`) never branch on theme — they render
inside whatever the registry (`src/themes/registry.ts`) resolves for the
event's `theme_key`. Adding a 5th theme = new folder + one registry line +
one `CHECK` constraint update; no shared component changes.

**Theme selection is developer-only**, enforced at the database layer (RLS:
only `is_developer()` can UPDATE `theme_key`... in practice enforced in the
API layer via `stripDeveloperOnlyFields`, since column-level RLS is awkward
in Postgres) and structurally: the admin edit API/UI never expose the field
at all, and the only endpoint that accepts `theme_key` is
`/api/developer/events/[id]`.

**Storage** — one bucket (`event-media`), objects at
`events/{eventId}/{photos|videos|thumbnails}/{file}`. All writes go through
the service-role client from server routes after an explicit role check;
guests never get direct storage write access.

**Upload security** — `src/lib/upload/validate.ts` sniffs real file type
from magic bytes (never trusts declared `Content-Type` or filename),
enforces per-event photo/video/size toggles, and generates a random storage
filename.

## Setup

1. `npm install`
2. Create a Supabase project, then run `supabase/schema.sql` then
   `supabase/storage.sql` against it (SQL editor or `supabase db push`).
3. Copy `.env.example` to `.env.local` and fill in your Supabase URL, anon
   key, service role key, `NEXT_PUBLIC_SITE_URL`, and at least one
   `DEVELOPER_BOOTSTRAP_EMAILS` entry — that email becomes a `developer` on
   first magic-link sign-in at `/login`.
4. `npm run dev`, sign in at `/login`, then visit `/developer` to create your
   first event.

## Known gaps / next steps (flagged per spec's "document the limitation")

- **Bulk "download all event media" as a ZIP** is not implemented — the spec
  explicitly says not to build something that loads gigabytes into browser
  memory. The clean way to add this is a queued server-side job (e.g. a
  Supabase Edge Function or background worker that streams to a temp ZIP in
  Storage and emails/notifies the admin a link is ready). Single-file
  download is implemented (lightbox + media manager).
- **Video thumbnails/poster generation and transcoding** aren't implemented.
  `media.thumbnail_path` and `duration_seconds` exist in the schema for this;
  wiring in a transcode step (e.g. Supabase Storage + a Mux/Cloudflare Stream
  webhook, or an Edge Function using ffmpeg) can populate them without
  touching the gallery/upload UI.
- **Event expiration (`expires_at`)** is stored but not enforced yet — add a
  scheduled function that flips `status` to `archived` past that timestamp.
- **Archived-event public message** — currently archived events simply 404
  like drafts; add a small branch in `getPublicEventBySlug` to render a
  configurable "this gallery has closed" state instead if desired.
- **Admin invite flow** — assigning an event admin currently requires that
  person to have already signed in to `/admin` once (so their `profiles` row
  exists). A proper `supabase.auth.admin.inviteUserByEmail` flow is a short
  follow-up in `/api/developer/events/[id]/admins`.
- **Image thumbnail generation** — the gallery currently serves the
  original upload as both grid thumbnail and lightbox image. For large
  camera photos, add a resize step (Supabase Storage transform on the free
  tier, or an Edge Function) writing to `thumbnail_path` on upload.
- Fonts referenced in theme tokens (Cormorant Garamond, Marcellus, Baloo 2,
  Rajdhani, etc.) aren't wired up via `next/font` yet — add them in
  `src/app/layout.tsx` or per-theme.

## Security boundaries worth knowing about

- RLS is defense-in-depth for anything touched with the anon key
  (`supabase/schema.sql`); the primary boundary for admin/developer writes
  is the server-side role check + service-role client pattern in every
  route handler.
- `/api/admin/media/[id]` and the bulk `/api/admin/media` route both resolve
  the media row's `event_id` first and re-check access against *that*
  event — an admin of event A can never act on event B's media by guessing
  an id.
