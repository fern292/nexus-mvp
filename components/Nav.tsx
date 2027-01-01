"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, Mark, type IconName } from "@/components/icons";
import { AccountMenu } from "@/components/SignIn";
import { useApi } from "@/lib/client-api";
import { TOOLS } from "@/lib/tools";

const ITEMS: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/portfolio", label: "Portfolio", icon: "stack" },
  { href: "/market", label: "Market", icon: "market" },
  { href: "/alerts", label: "Alerts", icon: "bell" },
  { href: "/wallets", label: "Wallets", icon: "wallet" },
  { href: TOOLS, label: "Tools", icon: "tools" },
];

const EXTRAS = {
  help: { href: "/help", label: "Help" },
  settings: { href: "/settings", label: "Settings" },
} as const;

/** The way to the help or the settings, for the bar on the left and for the top of a phone. */
export function ExtraLink({ to, stacked = false }: { to: keyof typeof EXTRAS; stacked?: boolean }) {
  const tr = useTr();
  const { href, label } = EXTRAS[to];
  const isCurrent = usePathname() === href;
  const ink = isCurrent ? "text-ink" : "text-mute hover:text-ink";
  if (!stacked) {
    return (
      <Link href={href} aria-label={tr(label)} className={`-m-2 rounded-xl p-2 ${ink}`}>
        <Icon name={to} className={`h-6 w-6 ${isCurrent ? "text-accent" : ""}`} />
      </Link>
    );
  }
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`mx-auto flex h-16 w-[4.75rem] flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium ${ink} ${
        isCurrent ? "bg-raised" : "hover:bg-panel"
      }`}
    >
      <Icon name={to} className={`h-6 w-6 ${isCurrent ? "text-accent" : ""}`} />
      {tr(label)}
    </Link>
  );
}

/** A bar on the left of a wide screen, and within reach of a thumb on a phone. */
export function Nav() {
  const tr = useTr();
  const pathname = usePathname();
  const { data } = useApi<{ unreadCount: number }>("/api/notifications?limit=1");
  const unread = data?.unreadCount ?? 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-rail pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:flex lg:w-[5.75rem] lg:flex-col lg:items-center lg:overflow-y-auto lg:border-t-0 lg:py-5">
      <Mark className="hidden h-9 w-9 lg:block" />
      <nav aria-label={tr("Pages")} className="lg:mt-7">
        <ul className="flex justify-around px-1 py-1.5 lg:flex-col lg:gap-2 lg:p-0">
          {ITEMS.map(({ href, label, icon }) => {
            const isCurrent =
              pathname === href ||
              pathname.startsWith(`${href}/`) ||
              // The first page of someone who is signed in is their portfolio.
              (href === "/portfolio" && pathname === "/");
            return (
              <li key={href} className="min-w-0 flex-1">
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[min(0.6875rem,3.1vw)] font-medium transition-colors sm:text-xs lg:h-16 lg:w-[4.75rem] ${
                    isCurrent
                      ? "text-ink lg:bg-raised"
                      : "text-mute hover:text-ink lg:hover:bg-panel"
                  }`}
                >
                  <span className="relative">
                    <Icon name={icon} className={`h-6 w-6 ${isCurrent ? "text-accent" : ""}`} />
                    {href === "/alerts" && unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-rail" />
                    )}
                  </span>
                  {tr(label)}
                  {href === "/alerts" && unread > 0 && (
                    <span className="sr-only">{tr("{0} new", unread)}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <section
        aria-label={tr("Your account")}
        className="mt-auto hidden w-full space-y-3 pt-6 lg:block"
      >
        <div>
          <ExtraLink to="help" stacked />
          <ExtraLink to="settings" stacked />
        </div>
        <AccountMenu stacked />
      </section>
    </div>
  );
}
