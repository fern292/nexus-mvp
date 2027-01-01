"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, linkClass } from "@/components/ui";
import { PORTFOLIO_TOOLS } from "@/lib/portfolio-tools";
import { TOOLS } from "@/lib/tools";

/** Everything else someone can do with their coins, out of the way until they look for it. */
export function PortfolioTools() {
  const tr = useTr();
  return (
    <section aria-labelledby="portfolio-tools">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="portfolio-tools" className="text-lg font-semibold">
          {tr("Do more with your portfolio")}
        </h2>
        <Link href={TOOLS} className={`${linkClass} -my-2 py-2`}>
          {tr("All tools")}
        </Link>
      </div>
      <div className="grid items-start gap-3 md:grid-cols-2">
        {PORTFOLIO_TOOLS.map(({ title, about, tools }) => (
          <details key={title} className={`${cardClass} group`}>
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{tr(title)}</span>
                <span className="block text-[0.9375rem] text-mute">{tr(about)}</span>
              </span>
              <Icon
                name="down"
                className="h-5 w-5 shrink-0 text-mute transition-transform group-open:rotate-180"
              />
            </summary>
            <ul className="border-t border-line px-5 py-2">
              {tools.map(({ href, name, about: what }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    aria-label={tr(name)}
                    className="-mx-2 block rounded-xl px-2 py-2.5 hover:bg-raised"
                  >
                    <span className="block font-medium text-accent">{tr(name)}</span>
                    <span aria-hidden className="block text-sm text-mute">
                      {tr(what)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
