-- One profile per account. Supabase keeps email and password in auth.users;
-- everything public about a user lives here.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),

  -- PROJECT.md 3.2: 3-30 characters; letters, numbers, periods, underscores,
  -- and single spaces between words (no leading, trailing or double spaces).
  constraint username_length check (char_length(username) between 3 and 30),
  constraint username_format check (
    username ~ '^[A-Za-z0-9._]+( [A-Za-z0-9._]+)*$'
  )
);

-- Unique ignoring case, so "Nick" and "nick" can't both exist.
create unique index profiles_username_lower_key on public.profiles (lower(username));

-- Row Level Security: signed-in users can read profiles. No insert, update or
-- delete policies, so the API can't change rows; the trigger below inserts them.
alter table public.profiles enable row level security;

create policy "Signed-in users can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- Create the profile in the same transaction as the account. If the username is
-- missing, invalid or taken, the insert fails and so does the whole sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
