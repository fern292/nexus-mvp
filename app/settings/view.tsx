"use client";

import Link from "next/link";
import { useSampleArrival } from "@/components/Arrivals";
import { DeliverySettings } from "@/components/DeliverySettings";
import { Icon } from "@/components/icons";
import { cardClass, PageHeader, secondaryButton, Switch } from "@/components/ui";
import { useApi, type DeliverySettings as DeliverySettingsData } from "@/lib/client-api";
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
          Nexus looks at your synced wallets about once a minute while you use it, and every ten
          minutes while it&apos;s open in the background.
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

/** Only the owner's own account gets an answer here, so nobody else sees this. */
function FeedbackLink() {
  const { data } = useApi<DeliverySettingsData>("/api/settings");
  if (!data?.feedback) return null;
  const { unread } = data.feedback;
  return (
    <section className={`${cardClass} flex items-center justify-between gap-4 p-5`}>
      <div>
        <h2 className="text-lg font-semibold">Feedback from the demo</h2>
        <p className="text-[15px] text-mute">
          {unread === 0
            ? "Nothing new. Only you can see this."
            : `${unread} new. Only you can see this.`}
        </p>
      </div>
      <Link href="/feedback" className={secondaryButton}>
        Read
      </Link>
    </section>
  );
}

export function SettingsView() {
  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle="How Nexus gets your attention" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <CoinSettings />
        <div className="space-y-5">
          <DeliverySettings />
          <FeedbackLink />
        </div>
      </div>
    </div>
  );
}
