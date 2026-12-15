-- PROJECT.md 3.3: every profile has one of the built-in avatars. The ids
-- match lib/avatars.ts; keep the two lists in sync.
alter table public.profiles
  add column avatar text not null default 'basketball',
  add constraint avatar_choice check (
    avatar in (
      'basketball', 'football', 'soccer', 'baseball', 'hockey', 'tennis',
      'trophy', 'whistle', 'star', 'bolt', 'flame', 'crown'
    )
  );

-- The default only fills in existing accounts. New ones must choose, so a
-- sign-up without an avatar fails like one without a username.
alter table public.profiles alter column avatar drop default;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, avatar)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    new.raw_user_meta_data ->> 'avatar'
  );
  return new;
end;
$$;
