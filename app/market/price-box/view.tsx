"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel } from "@/components/AskFields";
import { CoinChooser } from "@/components/CoinChooser";
import { CurrencySelect } from "@/components/CurrencyChoice";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import {
  cardClass,
  inputClass,
  linkClass,
  PageHeader,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import type { MarketCoin } from "@/lib/client-api";
import { escapeHtml } from "@/lib/escape-html";
import { type Language, LANGUAGES } from "@/lib/language";
import { type LookChoice, LOOKS } from "@/lib/look";
import { BOX_SCHEME, boxPath, boxSize, MAX_IN_BOX, type PriceBox } from "@/lib/price-box";

const LOOK_LABELS: Record<LookChoice, string> = {
  dark: "Dark",
  light: "Light",
  device: "Same as the visitor's device",
};

type Coin = Pick<MarketCoin, "contract" | "name"> & { id: string };

/** What someone puts in their own page, where the box should be. */
const codeFor = (site: string, box: PriceBox, title: string) => {
  const { width, height } = boxSize(box.coins.length);
  return `<iframe src="${escapeHtml(site + boxPath(box))}" title="${escapeHtml(title)}" width="${width}" height="${height}" style="border:0;max-width:100%;color-scheme:${BOX_SCHEME[box.look]}" loading="lazy"></iframe>`;
};

/** Choose one coin or a few and how the box looks, see it, and copy the code for it. */
export function PriceBoxView({ start, site }: { start: Coin; site: string }) {
  const tr = useTr();
  const id = useId();
  const [coins, setCoins] = useState([start]);
  const [code, setCode] = useState(tr.currency.code);
  const [language, setLanguage] = useState<Language>(tr.language);
  const [look, setLook] = useState<LookChoice>("light");
  const [isPicking, setPicking] = useState(false);
  const [isMissing, setMissing] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  const box = { coins: coins.map((c) => c.id), code, language, look };
  const title = tr("Price of {0} by Folioheron", tr.list(coins.map((c) => c.name)));
  const html = codeFor(site, box, title);

  /** What was copied before is no longer what is shown. */
  const change = (apply: () => void) => {
    apply();
    setCopied(null);
  };

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("A price box for your website")}
        subtitle={tr("Show the prices of up to five coins on your own website or blog, for free")}
      />
      <section
        aria-label={tr("How it looks")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-3 sm:p-6`}
      >
        <div className="sm:col-span-3">
          <h2 className={askLabel}>{tr("Coins in the box, up to {0}", MAX_IN_BOX)}</h2>
          <ul className="flex flex-wrap gap-2">
            {coins.map((coin) => (
              <li
                key={coin.id}
                className="flex items-center gap-2 rounded-full bg-raised py-1.5 pl-2 pr-3 ring-1 ring-inset ring-edge/60"
              >
                <TokenMark contract={coin.contract} coinId={coin.id} className="h-6 w-6" />
                <span className="max-w-48 truncate">{coin.name}</span>
                {coins.length > 1 && (
                  <button
                    onClick={() => change(() => setCoins(coins.filter((c) => c !== coin)))}
                    aria-label={tr("Remove {0}", coin.name)}
                    className="-my-1.5 -mr-3 rounded-full p-2.5 text-mute hover:text-ink"
                  >
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
            {coins.length < MAX_IN_BOX && (
              <li>
                <button onClick={() => setPicking(true)} className={secondaryButton}>
                  {tr("Add a coin")}
                </button>
              </li>
            )}
          </ul>
          {isMissing && (
            <p role="status" className="mt-1.5 text-sm text-warn">
              {tr("Only the 1,000 largest coins can be in a price box.")}
            </p>
          )}
        </div>
        <div>
          <span className={askLabel} aria-hidden>
            {tr("Currency")}
          </span>
          <CurrencySelect
            label={tr("Currency")}
            value={code}
            onChoose={(next) => change(() => setCode(next))}
            className="w-full"
          />
        </div>
        <div>
          <label htmlFor={`${id}-language`} className={askLabel}>
            {tr("Language of the box")}
          </label>
          <Select
            id={`${id}-language`}
            className="w-full"
            value={language}
            onChange={(e) => change(() => setLanguage(e.target.value as Language))}
          >
            {Object.entries(LANGUAGES).map(([key, name]) => (
              <option key={key} value={key} lang={key}>
                {name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor={`${id}-look`} className={askLabel}>
            {tr("Light or dark")}
          </label>
          <Select
            id={`${id}-look`}
            className="w-full"
            value={look}
            onChange={(e) => change(() => setLook(e.target.value as LookChoice))}
          >
            {LOOKS.map((key) => (
              <option key={key} value={key}>
                {tr(LOOK_LABELS[key])}
              </option>
            ))}
          </Select>
        </div>
      </section>
      <div className="grid items-start gap-5 lg:grid-cols-[auto_1fr]">
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="mb-4 text-lg font-medium">{tr("This is what it looks like")}</h2>
          <iframe
            // The same as in the code, but from wherever this page is.
            src={boxPath(box)}
            title={title}
            {...boxSize(coins.length)}
            className="max-w-full border-0"
            style={{ colorScheme: BOX_SCHEME[look] }}
          />
        </section>
        <section className={`${cardClass} p-5 sm:p-6`}>
          <label htmlFor={`${id}-html`} className="mb-3 block text-lg font-medium">
            {tr("Code for your website")}
          </label>
          <textarea
            id={`${id}-html`}
            readOnly
            rows={5}
            spellCheck={false}
            value={html}
            onFocus={(e) => e.target.select()}
            className={`${inputClass} break-all font-mono sm:text-sm`}
          />
          <button
            onClick={() =>
              navigator.clipboard.writeText(html).then(
                () => setCopied(true),
                () => setCopied(false)
              )
            }
            className={`${primaryButton} mt-3`}
          >
            {copied ? tr("Copied") : tr("Copy the code")}
          </button>
          <p role="status" className="mt-2 text-sm text-mute">
            {copied === false &&
              tr("This browser didn't allow that. Select the code and copy it yourself.")}
          </p>
        </section>
      </div>
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("How to use it")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "Paste the code where the box should be. In WordPress, add a block called “Custom HTML” and paste it there."
            )}
          </li>
          <li>
            {tr(
              "The price is read each time someone opens your page, and the box says what time it is from."
            )}
          </li>
          <li>
            {tr(
              "The box has no scripts and no cookies, and doesn't follow your visitors. Whoever clicks it goes to the coin on Folioheron."
            )}
          </li>
        </ul>
      </section>
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <CoinChooser
            except={coins.map((c) => c.contract)}
            onPick={(picked) => {
              setPicking(false);
              // One that someone added is only there for them.
              const isListed = picked.isTop && picked.id !== null;
              setMissing(!isListed);
              if (isListed) {
                const { contract, name } = picked;
                change(() => setCoins([...coins, { id: picked.id!, contract, name }]));
              }
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
