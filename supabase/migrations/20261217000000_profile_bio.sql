-- PROJECT.md 3.4: an optional biography of at most 250 characters.
-- Empty string, not null, means "no bio", so there's one way to say it.
alter table public.profiles
  add column bio text not null default '',
  add constraint bio_length check (char_length(bio) <= 250);

-- First change users can make to profiles: their own bio, nothing else.
-- The column-level grant stops updates to username, avatar or created_at;
-- the policy stops updates to anyone else's row.
grant update (bio) on public.profiles to authenticated;

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
