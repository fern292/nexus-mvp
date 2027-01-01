"use client";

import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass } from "@/components/styles";
import { VALUES } from "@/lib/values";

/** The three things Folioheron promises, side by side where there is room. */
export function Values({ heading: Heading }: { heading: "h2" | "h3" }) {
  const tr = useTr();
  return (
    <ul className="grid gap-4 text-left sm:gap-5 md:grid-cols-3">
      {VALUES.map(({ icon, title, text }) => (
        <li key={title} className={`${cardClass} p-6`}>
          <Icon name={icon} className="h-7 w-7 text-accent" />
          <Heading className="mt-3 text-xl font-medium">{tr(title)}</Heading>
          <p className="mt-1 text-base text-soft">{tr(text)}</p>
        </li>
      ))}
    </ul>
  );
}
