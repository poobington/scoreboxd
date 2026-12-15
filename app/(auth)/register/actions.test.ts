import { beforeEach, describe, expect, it, vi } from "vitest";
import { register } from "./actions";

// A stand-in for Supabase, so tests never create real accounts or send emails.
const supabase = {
  rpc: vi.fn(),
  auth: { signUp: vi.fn() },
};
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));

const getSportsAndTeams = vi.fn();
vi.mock("@/lib/favorites", () => ({
  getSportsAndTeams: () => getSportsAndTeams(),
}));

function form(fields: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const item of [value].flat()) data.append(name, item);
  }
  return data;
}

const valid = {
  username: " Nick W ",
  email: "nick@example.com",
  password: "password123",
  confirmPassword: "password123",
  avatar: "trophy",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.rpc.mockResolvedValue({ data: true, error: null });
  supabase.auth.signUp.mockResolvedValue({ data: {}, error: null });
  getSportsAndTeams.mockResolvedValue({
    sports: [{ id: "basketball", name: "Basketball" }],
    teams: [{ id: "nba-boston-celtics", league: "NBA", name: "Boston Celtics" }],
  });
});

describe("register", () => {
  it("signs up with the trimmed username and reports where the email went", async () => {
    const state = await register({}, form(valid));

    expect(supabase.rpc).toHaveBeenCalledWith("is_username_available", {
      name: "Nick W",
    });
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: "nick@example.com",
      password: "password123",
      options: {
        data: {
          username: "Nick W",
          avatar: "trophy",
          favorite_sports: [],
          favorite_teams: [],
        },
      },
    });
    expect(state).toEqual({ sentTo: "nick@example.com" });
  });

  it("returns field errors and never contacts Supabase for invalid input", async () => {
    const state = await register({}, form({ ...valid, password: "short" }));

    expect(state.errors?.password).toEqual([
      "Password must be at least 8 characters.",
    ]);
    expect(supabase.rpc).not.toHaveBeenCalled();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("saves favorite sports and teams without duplicates", async () => {
    await register(
      {},
      form({
        ...valid,
        favoriteSports: ["basketball", "basketball"],
        favoriteTeams: ["nba-boston-celtics"],
      }),
    );

    expect(supabase.auth.signUp.mock.calls[0][0].options.data).toMatchObject({
      favorite_sports: ["basketball"],
      favorite_teams: ["nba-boston-celtics"],
    });
  });

  it.each<Record<string, string[]>>([
    { favoriteSports: ["quidditch"] },
    { favoriteTeams: ["nba-made-up-team"] },
  ])("rejects favorites that don't exist: %j", async (favorites) => {
    const state = await register({}, form({ ...valid, ...favorites }));

    expect(state.formError).toMatch(/aren't available/);
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("shows a general error if sports and teams can't be loaded", async () => {
    getSportsAndTeams.mockRejectedValue(new Error("down"));

    const state = await register({}, form(valid));

    expect(state.formError).toBe("Something went wrong. Please try again.");
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("rejects a missing or unknown avatar", async () => {
    for (const avatar of ["", "unicorn"]) {
      const state = await register({}, form({ ...valid, avatar }));
      expect(state.errors?.avatar).toEqual(["Choose an avatar."]);
    }
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("keeps the username and email but never sends passwords back", async () => {
    const state = await register({}, form({ ...valid, password: "short" }));

    expect(state.values).toEqual({
      username: " Nick W ",
      email: "nick@example.com",
      avatar: "trophy",
      favoriteSports: [],
      favoriteTeams: [],
    });
    expect(JSON.stringify(state)).not.toContain("short");
  });

  it("rejects a taken username without signing up", async () => {
    supabase.rpc.mockResolvedValue({ data: false, error: null });

    const state = await register({}, form(valid));

    expect(state.errors?.username).toEqual(["That username is taken."]);
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("shows a general error if the username check fails", async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: "down" } });

    const state = await register({}, form(valid));

    expect(state.formError).toBe("Something went wrong. Please try again.");
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it("puts a weak-password error on the password field", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: {},
      error: { code: "weak_password", status: 422, message: "Password is too common." },
    });

    const state = await register({}, form(valid));

    expect(state.errors?.password).toEqual(["Password is too common."]);
  });

  it("explains when Supabase's email limit is hit", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: {},
      error: { code: "over_email_send_rate_limit", status: 429, message: "rate limit" },
    });

    const state = await register({}, form(valid));

    expect(state.formError).toBe(
      "Too many sign-up attempts. Please try again later.",
    );
  });

  it("shows a general error for any other sign-up failure", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: {},
      error: { code: "unexpected_failure", status: 500, message: "db error" },
    });

    const state = await register({}, form(valid));

    expect(state.formError).toBe("Something went wrong. Please try again.");
  });
});
