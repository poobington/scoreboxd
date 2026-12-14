-- New Supabase projects don't grant table access to API roles automatically.
-- Signed-in users need SELECT for the read policy on profiles to take effect.
grant select on public.profiles to authenticated;
