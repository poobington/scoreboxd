-- Lets the sign-in form accept a username: the server turns it into the email
-- Supabase Auth needs. Only the service role (the server's secret key) can call
-- it, so nobody can look up another user's email through the public API.
create function public.email_for_username(name text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(p.username) = lower(btrim(name));
$$;

revoke execute on function public.email_for_username(text) from public, anon, authenticated;
grant execute on function public.email_for_username(text) to service_role;
