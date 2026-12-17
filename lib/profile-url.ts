import { USERNAME_FORMAT } from "@/lib/validation/register";

export const profileUrl = (username: string) =>
  `/u/${encodeURIComponent(username)}`;

// Next.js leaves some characters encoded in route params (a space arrives as
// "%20"), so decode here. Usernames can't contain "%", so decoding twice is
// harmless. Returns null for anything that can't be a username, including "*",
// which Supabase's ilike filter would treat as a wildcard.
export function usernameFromUrl(param: string): string | null {
  let name: string;
  try {
    name = decodeURIComponent(param);
  } catch {
    return null; // Broken encoding, e.g. "%E0".
  }
  return USERNAME_FORMAT.test(name) ? name : null;
}
