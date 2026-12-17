"use client";

import { useActionState, useState } from "react";
import { SortableList } from "@/components/sortable-list";
import type { Sport, Team } from "@/lib/favorites";
import { updateFavorites, type FavoritesState } from "./actions";
import { FavoriteChips, teamLabel } from "./favorite-chips";

// The owner's view of their favorites: read-only until they press Edit, then
// pickers plus drag-to-reorder lists, saved together with one button.
export function FavoritesEditor({
  sports,
  teams,
  mySports,
  myTeams,
}: {
  sports: Sport[]; // everything that can be picked
  teams: Team[];
  mySports: string[]; // the saved favorites' ids, in order
  myTeams: string[];
}) {
  const [editing, setEditing] = useState(false);
  const [sportIds, setSportIds] = useState(mySports);
  const [teamIds, setTeamIds] = useState(myTeams);
  // Kept here, not in the action state, so reopening the editor clears it.
  const [error, setError] = useState<string | undefined>();
  const [, formAction, pending] = useActionState<FavoritesState, FormData>(
    async (previous, formData) => {
      const result = await updateFavorites(previous, formData);
      setError(result.error);
      if (result.saved) setEditing(false);
      return result;
    },
    {},
  );

  const sportName = new Map(sports.map((sport) => [sport.id, sport.name]));
  const teamName = new Map(teams.map((team) => [team.id, teamLabel(team)]));
  const leagues = [...new Set(teams.map((team) => team.league))];

  function startEditing() {
    // Start from what's saved, which may have changed since the last edit.
    setSportIds(mySports);
    setTeamIds(myTeams);
    setError(undefined);
    setEditing(true);
  }

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((other) => other !== id) : [...list, id];

  if (!editing) {
    return (
      <div className="favorites">
        <h2>Favorite sports</h2>
        <FavoriteChips items={mySports.map((id) => sportName.get(id) ?? id)} />
        <h2>Favorite teams</h2>
        <FavoriteChips items={myTeams.map((id) => teamName.get(id) ?? id)} />
        <button type="button" className="favorites-edit" onClick={startEditing}>
          Edit favorites
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="favorites">
      <h2>Favorite sports</h2>
      {sportIds.length > 0 ? (
        <SortableList
          label="Your favorite sports, in order"
          items={sportIds.map((id) => ({ id, label: sportName.get(id) ?? id }))}
          onReorder={setSportIds}
          onRemove={(id) => setSportIds(toggle(sportIds, id))}
        />
      ) : (
        <p className="register-description">Pick sports below. New picks go to the end.</p>
      )}
      <div className="chip-grid favorites-picker">
        {sports.map((sport) => (
          <label key={sport.id} className="chip">
            <input
              type="checkbox"
              checked={sportIds.includes(sport.id)}
              onChange={() => setSportIds(toggle(sportIds, sport.id))}
            />
            {sport.name}
          </label>
        ))}
      </div>

      <h2>Favorite teams</h2>
      {teamIds.length > 0 ? (
        <SortableList
          label="Your favorite teams, in order"
          items={teamIds.map((id) => ({ id, label: teamName.get(id) ?? id }))}
          onReorder={setTeamIds}
          onRemove={(id) => setTeamIds(toggle(teamIds, id))}
        />
      ) : (
        <p className="register-description">Pick teams below. New picks go to the end.</p>
      )}
      <div className="favorites-picker">
        {leagues.map((league) => (
          <details key={league} className="league-group">
            <summary>{league}</summary>
            <div className="chip-grid">
              {teams
                .filter((team) => team.league === league)
                .map((team) => (
                  <label key={team.id} className="chip">
                    <input
                      type="checkbox"
                      checked={teamIds.includes(team.id)}
                      onChange={() => setTeamIds(toggle(teamIds, team.id))}
                    />
                    {team.name}
                  </label>
                ))}
            </div>
          </details>
        ))}
      </div>

      {/* What gets saved: the ids in the order shown above. */}
      {sportIds.map((id) => (
        <input key={id} type="hidden" name="sports" value={id} />
      ))}
      {teamIds.map((id) => (
        <input key={id} type="hidden" name="teams" value={id} />
      ))}

      {error && (
        <p className="register-error" role="alert">
          {error}
        </p>
      )}
      <div className="favorites-actions">
        <button
          type="button"
          className="favorites-cancel"
          onClick={() => setEditing(false)}
          disabled={pending}
        >
          Cancel
        </button>
        <button type="submit" className="bio-save" disabled={pending}>
          {pending ? "Saving…" : "Save favorites"}
        </button>
      </div>
    </form>
  );
}
