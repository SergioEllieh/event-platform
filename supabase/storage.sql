-- Run after schema.sql. Creates the single multi-tenant media bucket.
-- Objects are organized as events/{event_id}/{photos|videos|thumbnails}/{file}
-- and events/{event_id}/branding/{file} -- see src/lib/storage.ts.

insert into storage.buckets (id, name, public)
values ('event-media', 'event-media', true)
on conflict (id) do nothing;

-- Public read: anyone can view media in the bucket (gallery is public by
-- design once an event is active; per-media approval/status is enforced by
-- the `media` table RLS + API layer before a URL is ever handed out, not by
-- storage-level access control).
create policy "event-media public read"
  on storage.objects for select
  using (bucket_id = 'event-media');

-- All writes/deletes go through the service-role client from server routes
-- (upload API, admin media management), after an explicit role/ownership
-- check in application code -- so no anon/authenticated INSERT or DELETE
-- policy is defined here. This mirrors the RLS note in schema.sql: guest
-- uploads never touch storage with the anon key directly.
