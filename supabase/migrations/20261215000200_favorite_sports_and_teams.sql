-- PROJECT.md 3.4: optional favorite sports and teams. Sports and teams are
-- tables (not code lists) because game pages will link to teams later.

create table public.sports (
  id text primary key,
  name text not null unique
);

create table public.teams (
  id text primary key,
  league text not null,
  sport_id text not null references public.sports (id),
  name text not null,
  unique (league, name)
);

-- Which sports and teams each user follows. No limit on how many.
create table public.profile_favorite_sports (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  sport_id text not null references public.sports (id),
  primary key (profile_id, sport_id)
);

create table public.profile_favorite_teams (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  team_id text not null references public.teams (id),
  primary key (profile_id, team_id)
);

-- Row Level Security. Sports and teams are public: the sign-up page shows them
-- before the user has an account. Favorites are readable like profiles are.
-- No insert, update or delete policies: only migrations and the sign-up
-- trigger write these tables for now.
alter table public.sports enable row level security;
alter table public.teams enable row level security;
alter table public.profile_favorite_sports enable row level security;
alter table public.profile_favorite_teams enable row level security;

create policy "Anyone can read sports" on public.sports
  for select to anon, authenticated using (true);
create policy "Anyone can read teams" on public.teams
  for select to anon, authenticated using (true);
create policy "Signed-in users can read favorite sports" on public.profile_favorite_sports
  for select to authenticated using (true);
create policy "Signed-in users can read favorite teams" on public.profile_favorite_teams
  for select to authenticated using (true);

grant select on public.sports, public.teams to anon, authenticated;
grant select on public.profile_favorite_sports, public.profile_favorite_teams to authenticated;

-- Save the favorites chosen at sign-up in the same transaction as the account.
-- An unknown id breaks a foreign key, which fails the whole sign-up.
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

  insert into public.profile_favorite_sports (profile_id, sport_id)
  select new.id, jsonb_array_elements_text(
    coalesce(new.raw_user_meta_data -> 'favorite_sports', '[]'::jsonb)
  );

  insert into public.profile_favorite_teams (profile_id, team_id)
  select new.id, jsonb_array_elements_text(
    coalesce(new.raw_user_meta_data -> 'favorite_teams', '[]'::jsonb)
  );

  return new;
end;
$$;

insert into public.sports (id, name) values
  ('basketball', 'Basketball'),
  ('football', 'Football'),
  ('baseball', 'Baseball'),
  ('hockey', 'Hockey'),
  ('soccer', 'Soccer'),
  ('tennis', 'Tennis'),
  ('golf', 'Golf'),
  ('boxing', 'Boxing'),
  ('mma', 'MMA'),
  ('motorsport', 'Motorsport'),
  ('cricket', 'Cricket'),
  ('rugby', 'Rugby');

-- Team ids are built from the league and name, e.g. 'nba-los-angeles-lakers'.
insert into public.teams (id, league, sport_id, name)
select
  lower(league) || '-' || trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')),
  league,
  case league
    when 'NBA' then 'basketball'
    when 'NFL' then 'football'
    when 'MLB' then 'baseball'
    when 'NHL' then 'hockey'
  end,
  name
from (values
  ('NBA', 'Atlanta Hawks'), ('NBA', 'Boston Celtics'), ('NBA', 'Brooklyn Nets'),
  ('NBA', 'Charlotte Hornets'), ('NBA', 'Chicago Bulls'), ('NBA', 'Cleveland Cavaliers'),
  ('NBA', 'Dallas Mavericks'), ('NBA', 'Denver Nuggets'), ('NBA', 'Detroit Pistons'),
  ('NBA', 'Golden State Warriors'), ('NBA', 'Houston Rockets'), ('NBA', 'Indiana Pacers'),
  ('NBA', 'LA Clippers'), ('NBA', 'Los Angeles Lakers'), ('NBA', 'Memphis Grizzlies'),
  ('NBA', 'Miami Heat'), ('NBA', 'Milwaukee Bucks'), ('NBA', 'Minnesota Timberwolves'),
  ('NBA', 'New Orleans Pelicans'), ('NBA', 'New York Knicks'), ('NBA', 'Oklahoma City Thunder'),
  ('NBA', 'Orlando Magic'), ('NBA', 'Philadelphia 76ers'), ('NBA', 'Phoenix Suns'),
  ('NBA', 'Portland Trail Blazers'), ('NBA', 'Sacramento Kings'), ('NBA', 'San Antonio Spurs'),
  ('NBA', 'Toronto Raptors'), ('NBA', 'Utah Jazz'), ('NBA', 'Washington Wizards'),

  ('NFL', 'Arizona Cardinals'), ('NFL', 'Atlanta Falcons'), ('NFL', 'Baltimore Ravens'),
  ('NFL', 'Buffalo Bills'), ('NFL', 'Carolina Panthers'), ('NFL', 'Chicago Bears'),
  ('NFL', 'Cincinnati Bengals'), ('NFL', 'Cleveland Browns'), ('NFL', 'Dallas Cowboys'),
  ('NFL', 'Denver Broncos'), ('NFL', 'Detroit Lions'), ('NFL', 'Green Bay Packers'),
  ('NFL', 'Houston Texans'), ('NFL', 'Indianapolis Colts'), ('NFL', 'Jacksonville Jaguars'),
  ('NFL', 'Kansas City Chiefs'), ('NFL', 'Las Vegas Raiders'), ('NFL', 'Los Angeles Chargers'),
  ('NFL', 'Los Angeles Rams'), ('NFL', 'Miami Dolphins'), ('NFL', 'Minnesota Vikings'),
  ('NFL', 'New England Patriots'), ('NFL', 'New Orleans Saints'), ('NFL', 'New York Giants'),
  ('NFL', 'New York Jets'), ('NFL', 'Philadelphia Eagles'), ('NFL', 'Pittsburgh Steelers'),
  ('NFL', 'San Francisco 49ers'), ('NFL', 'Seattle Seahawks'), ('NFL', 'Tampa Bay Buccaneers'),
  ('NFL', 'Tennessee Titans'), ('NFL', 'Washington Commanders'),

  ('MLB', 'Arizona Diamondbacks'), ('MLB', 'Athletics'), ('MLB', 'Atlanta Braves'),
  ('MLB', 'Baltimore Orioles'), ('MLB', 'Boston Red Sox'), ('MLB', 'Chicago Cubs'),
  ('MLB', 'Chicago White Sox'), ('MLB', 'Cincinnati Reds'), ('MLB', 'Cleveland Guardians'),
  ('MLB', 'Colorado Rockies'), ('MLB', 'Detroit Tigers'), ('MLB', 'Houston Astros'),
  ('MLB', 'Kansas City Royals'), ('MLB', 'Los Angeles Angels'), ('MLB', 'Los Angeles Dodgers'),
  ('MLB', 'Miami Marlins'), ('MLB', 'Milwaukee Brewers'), ('MLB', 'Minnesota Twins'),
  ('MLB', 'New York Mets'), ('MLB', 'New York Yankees'), ('MLB', 'Philadelphia Phillies'),
  ('MLB', 'Pittsburgh Pirates'), ('MLB', 'San Diego Padres'), ('MLB', 'San Francisco Giants'),
  ('MLB', 'Seattle Mariners'), ('MLB', 'St. Louis Cardinals'), ('MLB', 'Tampa Bay Rays'),
  ('MLB', 'Texas Rangers'), ('MLB', 'Toronto Blue Jays'), ('MLB', 'Washington Nationals'),

  ('NHL', 'Anaheim Ducks'), ('NHL', 'Boston Bruins'), ('NHL', 'Buffalo Sabres'),
  ('NHL', 'Calgary Flames'), ('NHL', 'Carolina Hurricanes'), ('NHL', 'Chicago Blackhawks'),
  ('NHL', 'Colorado Avalanche'), ('NHL', 'Columbus Blue Jackets'), ('NHL', 'Dallas Stars'),
  ('NHL', 'Detroit Red Wings'), ('NHL', 'Edmonton Oilers'), ('NHL', 'Florida Panthers'),
  ('NHL', 'Los Angeles Kings'), ('NHL', 'Minnesota Wild'), ('NHL', 'Montreal Canadiens'),
  ('NHL', 'Nashville Predators'), ('NHL', 'New Jersey Devils'), ('NHL', 'New York Islanders'),
  ('NHL', 'New York Rangers'), ('NHL', 'Ottawa Senators'), ('NHL', 'Philadelphia Flyers'),
  ('NHL', 'Pittsburgh Penguins'), ('NHL', 'San Jose Sharks'), ('NHL', 'Seattle Kraken'),
  ('NHL', 'St. Louis Blues'), ('NHL', 'Tampa Bay Lightning'), ('NHL', 'Toronto Maple Leafs'),
  ('NHL', 'Utah Mammoth'), ('NHL', 'Vancouver Canucks'), ('NHL', 'Vegas Golden Knights'),
  ('NHL', 'Washington Capitals'), ('NHL', 'Winnipeg Jets')
) as t (league, name);
