"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { useTr } from "@/components/Language";
import { Notice, primaryButton, secondaryButton } from "@/components/ui";
import { useApi, type AssetPage, type Summary } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import { drawPicture, pickBest } from "@/lib/share-picture";
import { usePortfolio } from "@/lib/use-portfolio";

const NAME = "folioheron.png";

function canShare(file: File) {
  try {
    return navigator.canShare?.({ files: [file] }) ?? false;
  } catch {
    return false;
  }
}

/** Makes a picture of how someone's coins did, in percent only. */
export function SharePicture({ summary, onClose }: { summary: Summary; onClose: () => void }) {
  const tr = useTr();
  const { data: session } = useSession();
  const { scoped } = usePortfolio();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bought = summary.gain?.gainPercent ?? null;
  const [by, setBy] = useState<"bought" | "day">(bought === null ? "day" : "bought");
  const [hasNames, setHasNames] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  const { data, error } = useApi<AssetPage>(
    scoped("/api/assets?sort=valueUsd&order=desc&page=1&limit=100")
  );

  const percent = by === "bought" ? bought! : summary.change24hPercent;
  const best = hasNames && data ? pickBest(data.data, by) : [];
  const words = {
    title: tr("My coins"),
    percent: formatPercent(percent),
    isUp: percent >= 0,
    when: by === "bought" ? tr("since I bought them") : tr("in the last 24 hours"),
    best: best.map((coin) => ({ ...coin, percent: formatPercent(coin.percent) })),
    bestTitle: tr("Up the most"),
    date: new Date().toLocaleDateString(tr.locale, { dateStyle: "long" }),
    example: session?.user.isDemo ? tr("Example from the demo") : null,
  };
  const said = JSON.stringify(words);

  useEffect(() => {
    let isOld = false;
    const element = canvas.current!;
    const font = getComputedStyle(document.body).fontFamily;
    // A canvas doesn't wait for fonts by itself.
    void Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 40px ${font}`)))
      .catch(() => undefined)
      .then(() => {
        if (isOld) return;
        drawPicture(element, JSON.parse(said), font);
        element.toBlob((blob) => {
          if (isOld) return;
          setFailed(!blob);
          setFile(blob && new File([blob], NAME, { type: "image/png" }));
        }, "image/png");
      });
    return () => {
      isOld = true;
    };
  }, [said]);

  function save() {
    const url = URL.createObjectURL(file!);
    const link = document.createElement("a");
    link.href = url;
    link.download = NAME;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <Dialog title={tr("A picture to share")} onClose={onClose}>
      <div className="space-y-4">
        <canvas
          ref={canvas}
          role="img"
          aria-label={[
            `${words.title}: ${words.percent} ${words.when}`,
            ...words.best.map((b) => `${b.symbol} ${b.percent}`),
          ].join(", ")}
          className="aspect-square w-full rounded-2xl bg-ground"
        />
        {bought !== null && (
          <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
            <legend className="sr-only">{tr("Which gain to show")}</legend>
            {(["bought", "day"] as const).map((value) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="share-by"
                  checked={by === value}
                  onChange={() => setBy(value)}
                  className="h-5 w-5 accent-accent"
                />
                {value === "bought" ? tr("Since you bought") : tr("Last 24 hours")}
              </label>
            ))}
          </fieldset>
        )}
        <label className="flex items-center gap-2 text-[0.9375rem]">
          <input
            type="checkbox"
            checked={hasNames}
            onChange={(e) => setHasNames(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-accent"
          />
          {tr("Name the coins that rose the most")}
        </label>
        {error && hasNames && <Notice tone="error">{tr.any(error.message)}</Notice>}
        {hasNames && data && best.length === 0 && (
          <p className="text-[0.9375rem] text-mute">
            {tr("None of your coins rose in that time.")}
          </p>
        )}
        <p className="text-sm text-mute">
          {tr(
            "It only shows percentages, never amounts or your wallet. It is made on your device, and Folioheron doesn't keep it."
          )}
        </p>
        {failed && (
          <Notice tone="error">{tr("The picture couldn't be made in this browser.")}</Notice>
        )}
        <div className="flex flex-wrap gap-2.5">
          {file && canShare(file) && (
            <button
              // Closing the phone's own window without choosing anything isn't a mistake.
              onClick={() => navigator.share({ files: [file] }).catch(() => undefined)}
              className={primaryButton}
            >
              {tr("Share it")}
            </button>
          )}
          <button onClick={save} disabled={!file} className={secondaryButton}>
            {tr("Save the picture")}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
