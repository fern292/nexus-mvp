"use client";

import { useTr } from "@/components/Language";
import { formatPercent } from "@/lib/format";

export const cardClass = "rounded-3xl bg-panel bg-sheen";
const button =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.9375rem] transition-colors disabled:cursor-not-allowed disabled:opacity-60";
export const primaryButton = `${button} bg-ink font-semibold text-on-accent hover:bg-soft`;
export const secondaryButton = `${button} bg-raised font-medium text-ink ring-1 ring-inset ring-edge/60 hover:ring-edge`;
export const dangerButton = `${button} bg-loss font-semibold text-on-loss hover:bg-loss-strong`;
/** For small things next to other things. Tall enough to hit with a thumb. */
export const quietButton =
  "-my-2 inline-flex items-center gap-1.5 py-2 text-[0.9375rem] font-medium text-mute underline-offset-4 hover:text-ink hover:underline disabled:opacity-60";
export const linkClass =
  "font-medium text-accent underline-offset-4 hover:underline disabled:opacity-60";
export const inputClass =
  "w-full rounded-xl border border-edge bg-ground px-3.5 py-2.5 text-base text-ink placeholder-mute sm:text-[0.9375rem]";

export function Spinner() {
  const tr = useTr();
  return (
    <span
      role="status"
      aria-label={tr("Loading")}
      className="inline-block h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        <p className="text-mute">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

export function Panel({
  title,
  aside,
  className = "",
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className={`${cardClass} p-5 ${className}`}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="font-semibold text-ink">{title}</h2>
        {aside && <div className="text-sm text-mute">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

/** A total, large, with the cents stepped back so that the dollars are read first. */
export function Total({ value, className = "" }: { value: number; className?: string }) {
  const tr = useTr();
  const [dollars, cents] = tr.usd(value).split(/(?=\.\d+$)/);
  return (
    <p className={`font-medium leading-tight tracking-tight tabular-nums ${className}`}>
      {dollars}
      {cents && <span className="text-[0.55em] tracking-normal text-mute">{cents}</span>}
    </p>
  );
}

/** Up or down, said three ways: the sign, the arrow and the color. */
export function Change({
  percent,
  text = formatPercent(percent),
}: {
  percent: number | null;
  /** Shown instead of the percentage, such as an amount in dollars. */
  text?: string;
}) {
  const direction = percent === null || Math.abs(percent) < 0.005 ? 0 : Math.sign(percent);
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap tabular-nums ${
        direction === 0 ? "text-mute" : direction > 0 ? "text-gain" : "text-loss"
      }`}
    >
      {direction !== 0 && (
        <svg viewBox="0 0 10 10" aria-hidden className="h-[0.6em] w-[0.6em] fill-current">
          <path d={direction > 0 ? "M5 1 10 9H0Z" : "M5 9 0 1h10Z"} />
        </svg>
      )}
      {text}
    </span>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-accent" : "bg-edge"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full transition-transform ${
          checked ? "translate-x-5 bg-on-accent" : "translate-x-0 bg-rail"
        }`}
      />
    </button>
  );
}

export function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-3xl bg-panel ${className}`} />;
}

export function Notice({
  tone,
  children,
}: {
  tone: "info" | "error" | "warning";
  children: React.ReactNode;
}) {
  const tones = { info: "border-edge", warning: "border-warn", error: "border-loss" };
  const inks = { info: "text-ink", warning: "text-warn", error: "text-loss" };
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border bg-ground px-4 py-3 text-[0.9375rem] ${tones[tone]} ${inks[tone]}`}
    >
      {children}
    </p>
  );
}
