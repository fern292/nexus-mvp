import { looks } from "@/lib/theme";

/** "device" follows what the phone or computer is set to. */
export const LOOKS = ["dark", "light", "device"] as const;
export type LookChoice = (typeof LOOKS)[number];

/** A cookie, so that the server already sends the right one and nothing flashes. */
export const LOOK_COOKIE = "nexus-look";

export const readLook = (value: string | undefined): LookChoice =>
  LOOKS.find((look) => look === value) ?? "dark";

/** The color of the bar a phone draws around the page. */
export const barColors = (choice: LookChoice) =>
  choice === "device"
    ? [
        { media: "(prefers-color-scheme: light)", color: looks.light.grounds.rail },
        { media: "(prefers-color-scheme: dark)", color: looks.dark.grounds.rail },
      ]
    : [{ color: looks[choice].grounds.rail }];
