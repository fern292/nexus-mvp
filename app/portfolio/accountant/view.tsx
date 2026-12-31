"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MethodChoice } from "@/components/MethodChoice";
import {
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { type TaxReport, useApi } from "@/lib/client-api";
import { canBeRight, FIXING, type GapsAnswer } from "@/lib/gaps";
import { METHOD_CURRENCY, nameTaxYear } from "@/lib/tax-report";
import { useTaxMethod } from "@/lib/use-tax-method";

/** One download with what an accountant asks for, and what to look at before sending it. */
export function AccountantView() {
  const tr = useTr();
  const [method, setMethod] = useTaxMethod();
  const [year, setYear] = useState<number | null>(null);
  // Canada's way of counting is used elsewhere too, so that goes by the currency someone chose.
  const currency = method === "average" ? tr.currency.code : METHOD_CURRENCY[method];
  const { data, error } = useApi<{ data: TaxReport }>(
    `/api/tax-report?${new URLSearchParams({ method, currency, ...(year !== null && { year: String(year) }) })}`
  );
  const { data: known } = useApi<{ data: GapsAnswer }>("/api/gaps");
  const report = data?.data;
  const wrong = known?.data.gaps.filter((gap) => !canBeRight(gap.kind)).length ?? 0;
  return (
    <div className="space-y-6">
      <Link href="/portfolio/taxes" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Tax report")}
      </Link>
      <PageHeader
        title={tr("A folder for your accountant")}
        subtitle={tr("One download with everything they need for a tax year.")}
      />
      <Panel title={tr("Where do you pay taxes?")}>
        <MethodChoice
          method={method}
          onChoose={(value) => {
            setMethod(value);
            setYear(null);
          }}
        />
        <p className="mt-2 text-sm text-mute">
          {tr(
            "The United States counts the coins you bought first, and Canada the average cost. The other countries here have rules of their own."
          )}
        </p>
      </Panel>
      {error && !report ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !report ? (
        <Skeleton className="h-64" />
      ) : report.years.length === 0 ? (
        <Panel title={tr("Nothing to hand over yet")}>
          <p className="max-w-prose text-[0.9375rem] text-mute">
            {tr(
              "You have no sales or rewards written down, so there is nothing to report. Come back after your first sale."
            )}
          </p>
        </Panel>
      ) : (
        <>
          {report.years.length > 1 && (
            <div role="group" aria-label={tr("Year")} className="flex flex-wrap gap-2">
              {report.years.map((y) => (
                <button
                  key={y}
                  onClick={() => setYear(y)}
                  aria-pressed={y === report.year}
                  className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
                >
                  {nameTaxYear(y, method)}
                </button>
              ))}
            </div>
          )}
          {wrong > 0 && (
            <Notice tone="warning">
              {tr.rich(
                wrong === 1
                  ? "One thing in your records needs fixing first, or the report may be wrong. <0>See what</0>"
                  : "Some things in your records need fixing first, or the report may be wrong. <0>See what</0>",
                (s) => (
                  <Link href={FIXING} className={linkClass}>
                    {s}
                  </Link>
                )
              )}
            </Notice>
          )}
          <Panel title={tr("What is in this folder")}>
            <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem]">
              <li>
                {tr(
                  "A page to read first, with the totals, how they were worked out and what is missing."
                )}
              </li>
              <li>{tr("The tax report for Excel, with each sale and reward of that year.")}</li>
              <li>{tr("Every purchase, sale and move of all years for Excel.")}</li>
            </ul>
            <a
              href={`/api/export?${new URLSearchParams({ as: "accountant", year: String(report.year), method, currency })}`}
              download
              className={`${primaryButton} mt-5`}
            >
              {tr("Download the folder for {0}", nameTaxYear(report.year, method))}
            </a>
          </Panel>
          <Panel title={tr("Before you send it")}>
            <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
              <li>
                {tr(
                  "It is a zip file. Open it and look through it yourself first. Your accountant can open it the same way."
                )}
              </li>
              <li>
                {tr(
                  "What you have now isn't in it, and neither are your name or email address. It does show what you paid and received, and the names you gave your wallets."
                )}
              </li>
              <li>
                {tr(
                  "Email isn't private. If your accountant has a safe place to upload files, use that."
                )}
              </li>
              <li>
                {tr(
                  "Nobody needs your recovery phrase or passwords to do your taxes. Never give them away."
                )}
              </li>
            </ul>
          </Panel>
        </>
      )}
    </div>
  );
}
