"use client";

import { HideChoice } from "@/components/HideAmounts";
import { CurrencyChoice } from "@/components/CurrencyChoice";
import { LanguageChoice, useTr } from "@/components/Language";
import { InstallApp } from "@/components/InstallApp";
import Link from "next/link";
import { useSampleArrival } from "@/components/Arrivals";
import { Icon } from "@/components/icons";
import { EmailSwitch } from "@/components/EmailSwitch";
import { PushSwitch } from "@/components/PushSwitch";
import { cardClass, PageHeader, secondaryButton, Switch } from "@/components/ui";
import { LookChoice } from "@/components/LookChoice";
import { TextSize } from "@/components/TextSize";
import { WaysIn } from "@/components/WaysIn";
import { YourData } from "@/components/YourData";
import { useApi, type Settings } from "@/lib/client-api";
import { canVibrate, saveCoinSettings, useCoinSettings } from "@/lib/coin-feedback";
import { BIG_ARRIVAL_USD } from "@/lib/coin-size";

function CoinSettings() {
  const tr = useTr();
  const { sound, volume, vibration } = useCoinSettings();
  const showSample = useSampleArrival();
  const vibrates = canVibrate();
  const row = "flex items-center justify-between gap-4";
  return (
    <section className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="text-lg font-semibold">{tr("When coins arrive")}</h2>
        <p className="text-mute">
          {tr(
            "Folioheron usually notices within a minute while it's open. In the background it can take longer."
          )}
        </p>
      </div>
      <div className="space-y-3">
        <div className={row}>
          <div>
            <p className="font-medium">{tr("Coin sound")}</p>
            <p className="text-[0.9375rem] text-mute">
              {tr(
                "A handful of coins, or a longer shower when ${0} or more arrives at once.",
                BIG_ARRIVAL_USD
              )}
            </p>
          </div>
          <Switch
            label={tr("Coin sound")}
            checked={sound}
            onChange={() => saveCoinSettings({ sound: !sound })}
          />
        </div>
        <label className={`${row} ${sound ? "" : "opacity-60"}`}>
          <span className="text-[0.9375rem] text-soft">{tr("Volume")}</span>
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
          <p className="font-medium">{tr("Vibration")}</p>
          <p className="text-[0.9375rem] text-mute">
            {vibrates
              ? tr("A short one, together with the sound.")
              : tr(
                  "Not possible in this browser. It works on Android phones, in Chrome and Samsung Internet."
                )}
          </p>
        </div>
        {vibrates && (
          <Switch
            label={tr("Vibration")}
            checked={vibration}
            onChange={() => saveCoinSettings({ vibration: !vibration })}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5">
        <button onClick={() => showSample("few")} className={secondaryButton}>
          <Icon name="arrive" />
          {tr("Try a few coins")}
        </button>
        <button onClick={() => showSample("many")} className={secondaryButton}>
          <Icon name="arrive" />
          {tr("Try a lot")}
        </button>
        <p className="w-full text-[0.9375rem] text-mute">
          {tr("These choices are for this device only.")}
        </p>
      </div>
    </section>
  );
}

/** Only the owner's own account gets an answer here, so nobody else sees this. */
function ForTheOwner() {
  const tr = useTr();
  const { data } = useApi<Settings>("/api/settings");
  if (!data?.feedback || !data.problems) return null;
  const { unread } = data.feedback;
  const { count } = data.problems;
  const rows = [
    {
      title: tr("Feedback from the demo"),
      text: unread === 0 ? tr("Nothing new.") : tr("{0} new.", unread),
      href: "/feedback",
      action: tr("Read"),
    },
    {
      title: tr("Problems in Folioheron"),
      text: count === 0 ? tr("None lately.") : tr("{0} to look at.", count),
      href: "/problems",
      action: tr("Look"),
    },
    {
      title: tr("Visitors"),
      text: tr("How many come, and what they open."),
      href: "/visitors",
      action: tr("Show"),
    },
    {
      title: tr("Newsletter"),
      text: tr("Write to everyone who asked for news."),
      href: "/newsletter",
      action: tr("Write"),
    },
  ];
  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      {rows.map(({ title, text, href, action }) => (
        <div key={href} className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-[0.9375rem] text-mute">{tr("{0} Only you can see this.", text)}</p>
          </div>
          <Link href={href} className={secondaryButton}>
            {action}
          </Link>
        </div>
      ))}
    </section>
  );
}

/** `currency` is the one that was asked for, also while there is no rate for it. */
export function SettingsView({ currency }: { currency: string }) {
  const tr = useTr();
  return (
    <div className="space-y-5">
      <PageHeader
        title={tr("Settings")}
        subtitle={tr("How Folioheron looks, gets your attention, and what it keeps")}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <LanguageChoice />
          <CurrencyChoice asked={currency} />
          <HideChoice />
          <TextSize />
          <LookChoice />
          <CoinSettings />
          <InstallApp />
        </div>
        <div className="space-y-5">
          <WaysIn />
          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 text-lg font-semibold">{tr("Alerts")}</h2>
            <PushSwitch />
            <EmailSwitch />
          </section>
          <ForTheOwner />
          <YourData />
        </div>
      </div>
    </div>
  );
}
