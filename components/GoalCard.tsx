"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { type Goal, progressOf } from "@/lib/goal-plan";

const KEY = "/api/goal";
type Answer = { data: { goal: Goal | null; totalUsd: number } };

function GoalForm({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const [usd, setUsd] = useState(goal ? String(goal.usd) : "");
  const [by, setBy] = useState(goal?.by ?? "");
  const save = useMutation({
    mutationFn: (isKept: boolean) =>
      isKept ? api<Answer>(KEY, "PUT", { usd, by: by || null }) : api<Answer>(KEY, "DELETE"),
    onSuccess: (answer) => {
      queryClient.setQueryData([KEY], answer);
      onClose();
    },
  });
  const label = "mb-2 block text-[0.9375rem] font-medium text-soft";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(true);
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor={`${id}-usd`} className={label}>
          {tr("What should all your coins be worth, in US dollars?")}
        </label>
        <input
          id={`${id}-usd`}
          inputMode="decimal"
          autoComplete="off"
          required
          placeholder="50,000"
          value={usd}
          onChange={(e) => setUsd(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-by`} className={label}>
          {tr("By when?")} <span className="font-normal text-mute">{tr("(optional)")}</span>
        </label>
        <input
          id={`${id}-by`}
          type="date"
          value={by}
          onChange={(e) => setBy(e.target.value)}
          className={inputClass}
        />
      </div>
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={save.isPending} className={primaryButton}>
          {save.isPending ? tr("Saving...") : tr("Save goal")}
        </button>
        {goal && (
          <button
            type="button"
            disabled={save.isPending}
            onClick={() => save.mutate(false)}
            className={secondaryButton}
          >
            {tr("Remove goal")}
          </button>
        )}
      </div>
    </form>
  );
}

function GoalProgress({ goal, totalUsd }: { goal: Goal; totalUsd: number }) {
  const tr = useTr();
  const { percent, missingUsd, monthlyUsd, isLate } = progressOf(goal, totalUsd);
  return (
    <>
      <p className="mt-1 text-[0.9375rem] tabular-nums text-soft">
        {tr("{0} of {1}", tr.usd(totalUsd), tr.usd(goal.usd))}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={tr("Your goal")}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 flex-1 overflow-hidden rounded-full bg-raised"
        >
          <div
            className={`h-full rounded-full ${percent === 100 ? "bg-gain" : "bg-accent"}`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="font-medium tabular-nums">{percent}%</span>
      </div>
      <p className="mt-3 text-sm text-mute">
        {missingUsd === 0
          ? tr("You made it.")
          : monthlyUsd !== null
            ? tr(
                "{0} to go. If prices stayed as they are, that is {1} a month until {2}.",
                tr.usd(missingUsd),
                tr.usd(monthlyUsd),
                tr.day(goal.by!)
              )
            : isLate
              ? tr("{0} to go. The day you picked was {1}.", tr.usd(missingUsd), tr.day(goal.by!))
              : tr("{0} to go. Folioheron tells you when you get there.", tr.usd(missingUsd))}
      </p>
    </>
  );
}

/** What someone wants all their coins together to be worth, and how far along that is. */
export function GoalCard() {
  const tr = useTr();
  const [isOpen, setOpen] = useState(false);
  const { data, error } = useApi<Answer>(KEY);
  if (error && !data) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  if (!data) return <Skeleton className="h-28" />;
  const { goal, totalUsd } = data.data;
  return (
    <section className={`${cardClass} p-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{tr("Your goal")}</h2>
        <button onClick={() => setOpen(true)} className={`${linkClass} -my-2 py-2`}>
          {goal ? tr("Change") : tr("Set a goal")}
        </button>
      </div>
      {goal ? (
        <GoalProgress goal={goal} totalUsd={totalUsd} />
      ) : (
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr("Pick an amount for all your coins together, and see how far along you are.")}
        </p>
      )}
      {isOpen && (
        <Dialog title={tr("Your goal")} onClose={() => setOpen(false)}>
          <GoalForm goal={goal} onClose={() => setOpen(false)} />
        </Dialog>
      )}
    </section>
  );
}
