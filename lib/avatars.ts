// The built-in avatars (PROJECT.md 3.3). The ids are stored in profiles.avatar;
// keep this list in sync with the check constraint in supabase/migrations.
export const AVATARS = {
  basketball: "Basketball",
  football: "Football",
  soccer: "Soccer ball",
  baseball: "Baseball",
  hockey: "Hockey stick",
  tennis: "Tennis racket",
  trophy: "Trophy",
  whistle: "Whistle",
  star: "Star",
  bolt: "Lightning bolt",
  flame: "Flame",
  crown: "Crown",
} as const;

export type AvatarId = keyof typeof AVATARS;

export const AVATAR_IDS = Object.keys(AVATARS) as [AvatarId, ...AvatarId[]];
