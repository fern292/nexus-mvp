"use client";

import { useSession } from "next-auth/react";
import { useSampleArrival } from "@/components/Arrivals";
import { DeliverySettings } from "@/components/DeliverySettings";
import { Icon } from "@/components/icons";
import { cardClass, PageHeader, secondaryButton, Switch } from "@/components/ui";
import {
  BIG_ARRIVAL_USD,
  canVibrate,
  saveCoinSettings,
  useCoinSettings,
} from "@/lib/coin-feedback";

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
          Nexus looks at your synced wallets about twice a minute while it&apos;s open, so it can
          take a minute to notice.
        </p>
      </div>

      <div className="space-y-3">
        <div className={row}>
          <div>
            <p className="font-medium">Coin sound</p>
            <p className="text-[15px] text-mute">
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
          <span className="text-[15px] text-soft">Volume</span>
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
          <p className="text-[15px] text-mute">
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
        <p className="w-full text-[15px] text-mute">These choices are for this device only.</p>
      </div>
    </section>
  );
}

export function SettingsView() {
  const { data: session } = useSession();
  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle="How Nexus gets your attention" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <CoinSettings />
        {!session?.user.isDemo && <DeliverySettings />}
      </div>
    </div>
  );
}
