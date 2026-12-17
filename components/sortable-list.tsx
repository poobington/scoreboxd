"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { dropIndex, moveItem } from "@/lib/reorder";

type Item = { id: string; label: string };

type Drag = {
  pointerId: number;
  from: number;
  to: number;
  startY: number; // page position where the drag began
  dy: number; // how far the pointer has moved since
  middles: number[]; // each row's middle on the page, measured at the start
  step: number; // distance from one row to the next
};

// A vertical list the user can reorder by dragging a row (mouse, or the grip
// on touch screens) or with the arrow keys on a focused row.
export function SortableList({
  items,
  label,
  onReorder,
  onRemove,
}: {
  items: Item[];
  label: string;
  onReorder: (ids: string[]) => void;
  onRemove: (id: string) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const hintId = useId();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Moving a row can blur it, so the row just moved by keyboard is refocused
  // once after the list re-renders.
  const refocusId = useRef<string | null>(null);

  useEffect(() => {
    const id = refocusId.current;
    if (!id) return;
    refocusId.current = null;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)
      ?.focus();
  }, [items]);

  const ids = items.map((item) => item.id);

  function reorder(from: number, to: number) {
    if (from === to) return;
    onReorder(moveItem(ids, from, to));
    setAnnouncement(`${items[from].label} moved to position ${to + 1} of ${items.length}.`);
  }

  function startDrag(event: PointerEvent<HTMLLIElement>, index: number) {
    const target = event.target as HTMLElement;
    if (event.button !== 0 || target.closest("button")) return;
    // On touch, only the grip drags; elsewhere a swipe still scrolls the page.
    if (event.pointerType === "touch" && !target.closest(".sortable-grip")) return;

    const rects = [...listRef.current!.children].map((row) =>
      row.getBoundingClientRect(),
    );
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      pointerId: event.pointerId,
      from: index,
      to: index,
      startY: event.clientY + window.scrollY,
      dy: 0,
      middles: rects.map((rect) => rect.top + window.scrollY + rect.height / 2),
      step: rects.length > 1 ? rects[1].top - rects[0].top : rects[0].height,
    });
  }

  function moveDrag(event: PointerEvent<HTMLLIElement>) {
    if (drag?.pointerId !== event.pointerId) return;
    const dy = event.clientY + window.scrollY - drag.startY;
    const to = dropIndex(drag.middles, drag.from, drag.middles[drag.from] + dy);
    setDrag({ ...drag, dy, to });
  }

  function endDrag(event: PointerEvent<HTMLLIElement>) {
    if (drag?.pointerId !== event.pointerId) return;
    reorder(drag.from, drag.to);
    setDrag(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLLIElement>, index: number) {
    const to =
      event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : null;
    if (to === null || to < 0 || to >= items.length) return;
    event.preventDefault();
    refocusId.current = items[index].id;
    reorder(index, to);
  }

  // While dragging, the lifted row follows the pointer and the rows it passes
  // slide one step the other way to open its landing spot.
  function offset(index: number) {
    if (!drag) return 0;
    const { from, to, step } = drag;
    if (index === from) return drag.dy;
    if (from < to && index > from && index <= to) return -step;
    if (from > to && index >= to && index < from) return step;
    return 0;
  }

  return (
    <>
      <ol
        ref={listRef}
        className={drag ? "sortable dragging" : "sortable"}
        aria-label={label}
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            data-id={item.id}
            tabIndex={0}
            aria-describedby={hintId}
            className={drag?.from === index ? "sortable-row lifted" : "sortable-row"}
            style={{ transform: `translateY(${offset(index)}px)` }}
            onPointerDown={(event) => startDrag(event, index)}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span className="sortable-grip" aria-hidden="true">
              ⠿
            </span>
            <span className="sortable-number">{index + 1}</span>
            <span className="sortable-label">{item.label}</span>
            <button
              type="button"
              className="sortable-remove"
              aria-label={`Remove ${item.label}`}
              onClick={() => onRemove(item.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ol>
      <p id={hintId} className="sr-only">
        Drag to reorder, or press the up and down arrow keys.
      </p>
      <p className="sr-only" role="status">
        {announcement}
      </p>
    </>
  );
}
