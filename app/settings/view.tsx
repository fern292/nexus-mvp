"use client";

import Link from "next/link";
import { useSampleArrival } from "@/components/Arrivals";
import { Icon } from "@/components/icons";
import { PushSwitch } from "@/components/PushSwitch";
import { cardClass, PageHeader, secondaryButton, Switch } from "@/components/ui";
import { TextSize } from "@/components/TextSize";
import { YourData } from "@/components/YourData";
import { useApi, type Settings } from "@/lib/client-api";
import { canVibrate, saveCoinSettings, useCoinSettings } from "@/lib/coin-feedback";
import { BIG_ARRIVAL_USD } from "@/lib/coin-size";

function CoinSettings() {
  const { sound, volume, vibration } = useCoinSettings();
  const showSample = useSampleArrival();
  const vibrates = canVibrate();
  const row = "flex items-center justify-between gap-4";
  return (
    <section className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="text-lg font-semibold">When coins arrive</h2>
        <p className="text-mute">
          Nexus usually notices within a minute while it&apos;s open. In the background it can take
          longer.
        </p>
      </div>

      <div className="space-y-3">
        <div className={row}>
          <div>
            <p className="font-medium">Coin sound</p>
            <p className="text-[0.9375rem] text-mute">
              A handful of coins, or a longer shower when ${BIG_ARRIVAL_USD} or more arrives at
              once.
            </p>
          </div>
          <Switch
            label="Coin sound"
            checked={sound}
            onChange={() => saveCoinSettings({ sound: !sound })}
          />
        </div>
        <label className={`${row} ${sound ? "" : "opacity-60"}`}>
          <span className="text-[0.9375rem] text-soft">Volume</span>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={Math.round(volume * 100)}
            disabled={!sound}
            onChange={(e) => saveCoinSettings({ volume: Number(e.target.value) / 100 })}
            className="h-8 w-full max-w-60 accent-accent"
          />
        </label>
      </div>

      <div className={`${row} border-t border-line pt-5`}>
        <div>
          <p className="font-medium">Vibration</p>
          <p className="text-[0.9375rem] text-mute">
            {vibrates
              ? "A short one, together with the sound."
              : "Not possible in this browser. It works on Android phones, in Chrome and Samsung Internet."}
          </p>
        </div>
        {vibrates && (
          <Switch
            label="Vibration"
            checked={vibration}
            onChange={() => saveCoinSettings({ vibration: !vibration })}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5">
        <button onClick={() => showSample("few")} className={secondaryButton}>
          <Icon name="arrive" />
          Try a few coins
        </button>
        <button onClick={() => showSample("many")} className={secondaryButton}>
          <Icon name="arrive" />
          Try a lot
        </button>
        <p className="w-full text-[0.9375rem] text-mute">These choices are for this device only.</p>
      </div>
    </section>
  );
}

/** Only the owner's own account gets an answer here, so nobody else sees this. */
function ForTheOwner() {
  const { data } = useApi<Settings>("/api/settings");
  if (!data?.feedback || !data.problems) return null;
  const { unread } = data.feedback;
  const { count } = data.problems;
  const rows = [
    {
      title: "Feedback from the demo",
      text: unread === 0 ? "Nothing new." : `${unread} new.`,
      href: "/feedback",
      action: "Read",
    },
    {
      title: "Problems in Nexus",
      text: count === 0 ? "None lately." : `${count} to look at.`,
      href: "/problems",
      action: "Look",
    },
  ];
  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      {rows.map(({ title, text, href, action }) => (
        <div key={href} className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-[0.9375rem] text-mute">{text} Only you can see this.</p>
          </div>
          <Link href={href} className={secondaryButton}>
            {action}
          </Link>
        </div>
      ))}
    </section>
  );
}

export function SettingsView() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="How Nexus looks, gets your attention, and what it keeps"
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <TextSize />
          <CoinSettings />
        </div>
        <div className="space-y-5">
          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 text-lg font-semibold">Alerts</h2>
            <PushSwitch />
          </section>
          <ForTheOwner />
          <YourData />
        </div>
      </div>
    </div>
  );
}
