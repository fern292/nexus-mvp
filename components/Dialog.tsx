"use client";

import { useTr } from "@/components/Language";
import { useId, useLayoutEffect, useRef } from "react";
import { Icon } from "@/components/icons";

/** A window over the page, open for as long as it is mounted. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const tr = useTr();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current!;
    // A real dialog keeps the keyboard inside it.
    element.showModal();
    // Closing it before it is taken away is what gives focus back.
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="w-[calc(100%-2rem)] max-w-md rounded-3xl bg-panel p-0 text-left text-ink backdrop:bg-rail/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label={tr("Close")}
            className="rounded-xl p-2 hover:bg-raised"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
