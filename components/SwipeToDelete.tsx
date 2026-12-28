"use client";

import { useTr } from "@/components/Language";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { REVEAL_PX, settle, SLOP_PX } from "@/lib/swipe";

/**
 * A row that a finger can push to the left: a little way shows Delete, most of the way deletes.
 * The cross does the same for a mouse, a keyboard and a screen reader.
 */
export function SwipeToDelete({
  label,
  onDelete,
  children,
}: {
  label: string;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const tr = useTr();
  /** How far the row is pushed to the left. */
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const swipe = useRef<{ x: number; y: number; from: number; isSideways: boolean } | null>(null);
  const motion = isDragging
    ? ""
    : "transition-[width,transform] duration-200 motion-reduce:transition-none";

  /** How far left the row belongs with the finger where it is now. */
  const follow = (e: React.PointerEvent<HTMLElement>) =>
    Math.min(
      Math.max(swipe.current!.from + swipe.current!.x - e.clientX, 0),
      e.currentTarget.offsetWidth
    );

  return (
    <div
      className="relative touch-pan-y overflow-hidden"
      onPointerDown={(e) => {
        // A mouse selects text by dragging, and has the cross.
        if (e.pointerType === "mouse" || !e.isPrimary) return;
        swipe.current = { x: e.clientX, y: e.clientY, from: offset, isSideways: false };
      }}
      onPointerMove={(e) => {
        if (!swipe.current || !e.isPrimary) return;
        if (!swipe.current.isSideways) {
          const across = Math.abs(e.clientX - swipe.current.x);
          if (across < SLOP_PX || across < Math.abs(e.clientY - swipe.current.y)) return;
          swipe.current.isSideways = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setIsDragging(true);
        }
        setOffset(follow(e));
      }}
      onPointerUp={(e) => {
        if (swipe.current?.isSideways) {
          const width = e.currentTarget.offsetWidth;
          const rest = settle(follow(e), width);
          setOffset(rest === "delete" ? width : rest === "open" ? REVEAL_PX : 0);
          if (rest === "delete") onDelete();
        }
        swipe.current = null;
        setIsDragging(false);
      }}
      onPointerCancel={() => {
        // The page took over, to scroll.
        if (swipe.current?.isSideways) setOffset(0);
        swipe.current = null;
        setIsDragging(false);
      }}
    >
      <div
        className={`flex items-start gap-1 ${motion}`}
        style={{ transform: `translateX(-${offset}px)` }}
      >
        <div className="min-w-0 flex-1">{children}</div>
        <button
          onClick={onDelete}
          aria-label={label}
          className="-mt-1.5 shrink-0 rounded-xl p-2 text-mute hover:bg-raised hover:text-ink"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
      {/* The cross already says this to a screen reader and the keyboard. */}
      <button
        aria-hidden
        tabIndex={-1}
        onClick={onDelete}
        className={`absolute inset-y-0 right-0 overflow-hidden rounded-xl bg-loss text-[0.9375rem] font-semibold text-on-loss ${motion}`}
        style={{ width: offset }}
      >
        {tr("Delete")}
      </button>
    </div>
  );
}
