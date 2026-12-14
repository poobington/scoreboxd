-- Lets the sign-up form check a username before creating the account.
-- Signed-out visitors can't read profiles, so this answers only yes or no.
-- The unique index on profiles still decides if two people race for a name.
create function public.is_username_available(name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where lower(username) = lower(btrim(name))
  );
$$;

revoke execute on function public.is_username_available(text) from public;
grant execute on function public.is_username_available(text) to anon, authenticated;
