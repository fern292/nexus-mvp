"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, inputClass, PageHeader } from "@/components/ui";
import { findTools, TOOLS } from "@/lib/tools";

/** Every calculator and list, with a field to find one. */
export function ToolsView() {
  const tr = useTr();
  const isSignedIn = useSession().status === "authenticated";
  const [query, setQuery] = useState("");
  const groups = findTools(query, tr);
  const count = groups.reduce((sum, g) => sum + g.tools.length, 0);
  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("All tools")}
        subtitle={tr("Every calculator and list in one place. Most work without an account.")}
      >
        <ShareLink path={TOOLS} title={tr("Free crypto calculators and tools")} />
      </PageHeader>
      <div>
        <input
          type="search"
          aria-label={tr("Find a tool")}
          placeholder={tr("Try fees, tax or staking")}
          autoComplete="off"
          maxLength={60}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${inputClass} max-w-xl`}
        />
        <p role="status" className="mt-2 text-[0.9375rem] text-mute">
          {query.trim() &&
            (count === 0
              ? tr("Nothing fits that. Try one word, such as fees.")
              : count === 1
                ? tr("1 tool")
                : tr("{0} tools", count))}
        </p>
      </div>
      {groups.map(({ id, title, isOwn, tools }) => (
        <section key={id} aria-labelledby={id}>
          <h2 id={id} className="text-xl font-semibold">
            {tr(title)}
          </h2>
          {isOwn && !isSignedIn && (
            <p className="mt-1 text-[0.9375rem] text-mute">
              {tr("These ask you to sign in, or to look around in the demo.")}
            </p>
          )}
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {tools.map(({ href, name, about }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  className={`${cardClass} block h-full p-5 ring-1 ring-inset ring-transparent hover:ring-edge`}
                >
                  <span className="block text-lg font-medium">{tr(name)}</span>
                  <span className="mt-1 block text-[0.9375rem] text-soft">{tr(about)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
