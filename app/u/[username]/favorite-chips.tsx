// Read-only favorites, in the user's order. Used by the profile page for other
// people's profiles and by the favorites editor when it isn't editing.
export function FavoriteChips({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="register-description">None yet.</p>;
  return (
    <ul className="chip-grid">
      {items.map((item) => (
        <li key={item} className="chip">
          {item}
        </li>
      ))}
    </ul>
  );
}

export const teamLabel = (team: { league: string; name: string }) =>
  `${team.name} (${team.league})`;
