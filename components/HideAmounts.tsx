"use client";

import { useHidden, useTr } from "@/components/Language";
import { Icon } from "@/components/icons";
import { cardClass, Switch } from "@/components/ui";

/** Covers all amounts of whoever is signed in, for when someone else can see the screen. */
export function HideButton({ className = "" }: { className?: string }) {
  const tr = useTr();
  const [isHidden, setHidden] = useHidden();
  return (
    <button
      type="button"
      onClick={() => setHidden(!isHidden)}
      aria-label={isHidden ? tr("Show amounts") : tr("Hide amounts")}
      title={isHidden ? tr("Show amounts") : tr("Hide amounts")}
      className={`rounded-xl p-2 text-mute hover:bg-raised hover:text-ink ${className}`}
    >
      <Icon name={isHidden ? "eyeOff" : "eye"} className="h-6 w-6" />
    </button>
  );
}

/** The same choice in Settings, with what it does. */
export function HideChoice() {
  const tr = useTr();
  const [isHidden, setHidden] = useHidden();
  return (
    <section className={`${cardClass} flex items-center justify-between gap-4 p-5 sm:p-6`}>
      <div>
        <h2 className="text-lg font-semibold">{tr("Hide amounts")}</h2>
        <p className="text-[0.9375rem] text-mute">
          {tr(
            "Covers what you have and what it's worth, for when someone can see your screen. Prices and percentages stay. Notifications have their own switch, under Alerts. The eye next to your total does the same."
          )}
        </p>
      </div>
      <Switch label={tr("Hide amounts")} checked={isHidden} onChange={() => setHidden(!isHidden)} />
    </section>
  );
}
