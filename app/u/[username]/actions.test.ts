import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateBio } from "./actions";

// A stand-in for Supabase that records what the action asked it to do.
const eq = vi.fn();
const update = vi.fn(() => ({ eq }));
const supabase = {
  auth: { getClaims: vi.fn() },
  from: vi.fn(() => ({ update })),
};
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));

function form(bio: string) {
  const data = new FormData();
  data.set("bio", bio);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.auth.getClaims.mockResolvedValue({ data: { claims: { sub: "user-1" } } });
  eq.mockResolvedValue({ error: null });
});

describe("updateBio", () => {
  it("saves the cleaned-up bio to the signed-in user's own profile", async () => {
    expect(await updateBio({}, form("  Go Bills!\r\nLet's go  "))).toEqual({
      savedBio: "Go Bills!\nLet's go",
    });
    expect(supabase.from).toHaveBeenCalledWith("profiles");
    expect(update).toHaveBeenCalledWith({ bio: "Go Bills!\nLet's go" });
    expect(eq).toHaveBeenCalledWith("id", "user-1");
  });

  it("ignores any user id sent in the form", async () => {
    const data = form("hi");
    data.set("id", "someone-else");
    await updateBio({}, data);
    expect(eq).toHaveBeenCalledWith("id", "user-1");
  });

  it("refuses when nobody is signed in", async () => {
    supabase.auth.getClaims.mockResolvedValue({ data: null });
    expect(await updateBio({}, form("hi"))).toEqual({
      error: "Sign in to edit your bio.",
    });
    expect(update).not.toHaveBeenCalled();
  });

  it("refuses a bio over the limit without touching the database", async () => {
    const result = await updateBio({}, form("a".repeat(251)));
    expect(result.error).toMatch(/250 characters/);
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("shows a general message when the database fails", async () => {
    eq.mockResolvedValue({ error: { message: "boom" } });
    expect(await updateBio({}, form("hi"))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});
