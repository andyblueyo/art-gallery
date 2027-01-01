-- Migration 021: the forms' limits, kept in the database too
--
-- Checked 2026-12-31: handles, colours, text lengths and picture addresses
-- already fit, so there should be nothing to repair first. If a row doesn't
-- fit after all, the whole file stops and nothing changes.
--
-- Where the app saves these columns, and the limit its form sets:
--   AuthForm:              handle (30), display_name (50)
--   ProfileEditor:         both of those, bio (160), location (60), avatar_url,
--                          instagram_url (30), the six support handles (30)
--   GalleryEditorCanvas and GallerySalonWall: layout_mode
--   UploadZone and ArtworkCard: title (50), medium (50)
--   GallerySettingsPanel:  name (25), slug (25), background colour and picture
-- The limits here are higher, so older values stay valid (the longest title
-- is 136) and a form can change a little without another migration.
--
-- To take one rule off again:
--   alter table public.<table> drop constraint <name>;

begin;

-- Where this project keeps its files. Every Supabase project has its own
-- address, so this is the one line to change when building another.
create or replace function public.storage_url()
returns text
language sql
immutable
as $$
  select 'https://tlrhxlhzarpuqgtmuwfe.supabase.co/storage/v1/'
$$;

-- A handle becomes <handle>.galleryclub.online. Keep the reserved words the
-- same as in src/lib/handle.ts.
alter table public.profiles
  add constraint handle_allowed check (
    handle ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'
    and handle not in (
      'signup', 'login', 'dashboard', 'explore', 'api', 'admin', 'www', 'app',
      'terms', 'privacy', 'mail', 'support', 'help', 'status', 'about', 'blog',
      'security', 'staff', 'official', 'galleryclub'
    )
  ),
  add constraint text_lengths check (
    char_length(display_name) <= 80
    and char_length(bio) <= 300
    and char_length(location) <= 100
    and char_length(instagram_url) <= 200
    and char_length(venmo_handle) <= 80
    and char_length(cashapp_handle) <= 80
    and char_length(kofi_handle) <= 80
    and char_length(patreon_handle) <= 80
    and char_length(paypal_handle) <= 80
    and char_length(buymeacoffee_handle) <= 80
    and char_length(layout_mode) <= 20
  ),
  add constraint avatar_in_storage check (
    avatar_url is null
    or avatar_url = ''
    or (starts_with(avatar_url, public.storage_url()) and char_length(avatar_url) <= 1000)
  );

alter table public.artworks
  add constraint text_lengths check (
    char_length(title) <= 200
    and char_length(medium) <= 100
    and char_length(description) <= 2000
    and char_length(file_url) <= 1000
    and char_length(frame_file) <= 200
  ),
  add constraint file_type_known check (file_type in ('image', 'pdf')),
  add constraint edition_total_min check (edition_total >= 0);

-- The colour box takes typed text, so "white" and "rgb(1, 2, 3)" are fine.
-- This is the same pattern as in src/lib/wall-background.ts.
alter table public.galleries
  add constraint text_lengths check (
    char_length(name) <= 60
    and char_length(slug) <= 60
  ),
  add constraint background_color_plain check (
    background_color ~ '^[A-Za-z0-9_\s#.,%()/-]{0,64}$'
  ),
  add constraint background_in_storage check (
    background_image_url is null
    or background_image_url = ''
    or (starts_with(background_image_url, public.storage_url()) and char_length(background_image_url) <= 1000)
  );

-- One main gallery each. create_primary_gallery() adds it at sign-up.
create unique index galleries_one_primary_each
  on public.galleries (user_id)
  where is_primary;

commit;
