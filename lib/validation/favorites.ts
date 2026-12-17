import { z } from "zod";

// A list of sport or team ids, in the user's order. Repeats are dropped
// (keeping the first). The caps only stop absurdly large requests: there are
// 12 sports and 124 teams. Whether each id exists is checked separately.
const ids = (max: number) =>
  z
    .array(z.string())
    .max(max)
    .transform((list) => [...new Set(list)]);

export const favoriteSportIds = ids(100);
export const favoriteTeamIds = ids(500);

export const favoritesSchema = z.object({
  sports: favoriteSportIds,
  teams: favoriteTeamIds,
});
