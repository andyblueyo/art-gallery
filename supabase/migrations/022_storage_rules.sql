-- Migration 022: uploaded art stays as it was uploaded, and file lists are private
--
-- Pictures keep opening for everyone. The buckets are public, so opening a
-- file by its address, resized or not, doesn't use the permissions below.
--
-- What the app does with these files, all of which still works:
--   UploadZone and GallerySettingsPanel add new files to the artworks bucket.
--   ProfileEditor replaces a person's avatar in place, which takes insert,
--   update and select on their own folder.
--   Admins add frames.
-- Clearing out unused files has to happen on a server, with the secret key.
--
-- Checked 2026-12-31: every artwork file has a plain name in someone's folder.
-- If a piece points anywhere else after all, the whole file stops and nothing
-- changes.

begin;

-- A collected piece must not change, so files in the artworks bucket can be
-- added, but not replaced, renamed or deleted.
drop policy "Users can update their own artworks" on storage.objects;
drop policy "owners can delete" on storage.objects;

-- And a piece has to point at one of those files: a plain file name, with
-- exactly the artist's folder in front of it, so nothing like /../ fits.
alter table public.artworks
  add constraint file_in_own_folder check (
    file_url ~ '/[A-Za-z0-9-]+\.[a-z]+$'
    and regexp_replace(file_url, '[^/]+$', '')
      = public.storage_url() || 'object/public/artworks/' || artist_id::text || '/'
  );

-- People can list their own files, and admins the frames.
drop policy "public can view files" on storage.objects;
drop policy "Avatars are publicly viewable" on storage.objects;
drop policy "frames bucket public read" on storage.objects;

create policy "Users can list their own files"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('artworks', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "frames bucket admin read"
  on storage.objects for select to authenticated
  using (bucket_id = 'frames' and public.is_admin());

commit;
