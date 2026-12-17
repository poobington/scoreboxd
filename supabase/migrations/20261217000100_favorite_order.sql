-- Users choose the order of their favorite sports and teams; the profile
-- shows them in that order. position counts from 0 within each user's list.

alter table public.profile_favorite_sports add column position integer;
alter table public.profile_favorite_teams add column position integer;

-- Existing favorites start in alphabetical order.
update public.profile_favorite_sports f
set position = o.n
from (
  select f2.profile_id, f2.sport_id,
         row_number() over (partition by f2.profile_id order by s.name) - 1 as n
  from public.profile_favorite_sports f2
  join public.sports s on s.id = f2.sport_id
) o
where o.profile_id = f.profile_id and o.sport_id = f.sport_id;

update public.profile_favorite_teams f
set position = o.n
from (
  select f2.profile_id, f2.team_id,
         row_number() over (partition by f2.profile_id order by t.league, t.name) - 1 as n
  from public.profile_favorite_teams f2
  join public.teams t on t.id = f2.team_id
) o
where o.profile_id = f.profile_id and o.team_id = f.team_id;

-- Every favorite has a place, and no two share one.
alter table public.profile_favorite_sports
  alter column position set not null,
  add constraint favorite_sports_position_check check (position >= 0),
  add constraint favorite_sports_position_key unique (profile_id, position);

alter table public.profile_favorite_teams
  alter column position set not null,
  add constraint favorite_teams_position_check check (position >= 0),
  add constraint favorite_teams_position_key unique (profile_id, position);

-- Sign-up saves favorites in the order the form sent them.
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

  insert into public.profile_favorite_sports (profile_id, sport_id, position)
  select new.id, f.id, f.n - 1
  from jsonb_array_elements_text(
    coalesce(new.raw_user_meta_data -> 'favorite_sports', '[]'::jsonb)
  ) with ordinality as f (id, n);

  insert into public.profile_favorite_teams (profile_id, team_id, position)
  select new.id, f.id, f.n - 1
  from jsonb_array_elements_text(
    coalesce(new.raw_user_meta_data -> 'favorite_teams', '[]'::jsonb)
  ) with ordinality as f (id, n);

  return new;
end;
$$;

-- Replaces the signed-in user's favorites with these lists, in this order.
-- One function call is one transaction: if any id is unknown or repeated,
-- nothing changes. It only ever touches auth.uid()'s rows, so the favorites
-- tables still need no insert or delete permissions for API users.
create function public.set_favorites(sport_ids text[], team_ids text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  delete from public.profile_favorite_sports where profile_id = uid;
  insert into public.profile_favorite_sports (profile_id, sport_id, position)
  select uid, f.id, f.n - 1
  from unnest(sport_ids) with ordinality as f (id, n);

  delete from public.profile_favorite_teams where profile_id = uid;
  insert into public.profile_favorite_teams (profile_id, team_id, position)
  select uid, f.id, f.n - 1
  from unnest(team_ids) with ordinality as f (id, n);
end;
$$;

revoke execute on function public.set_favorites(text[], text[]) from public, anon;
grant execute on function public.set_favorites(text[], text[]) to authenticated;
