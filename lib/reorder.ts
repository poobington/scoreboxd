// Returns a copy of list with the item at `from` moved to index `to`.
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

// Where a dragged item would land: the number of other items whose middle is
// above the dragged item's middle. `middles` holds every item's middle (in
// list order), measured before the drag started.
export function dropIndex(middles: number[], from: number, draggedMiddle: number) {
  return middles.filter((middle, i) => i !== from && middle < draggedMiddle).length;
}
