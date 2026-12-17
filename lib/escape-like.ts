// Makes text match itself in a Postgres LIKE/ILIKE pattern. Usernames may
// contain "_", which ILIKE would otherwise treat as "any one character".
export function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}
