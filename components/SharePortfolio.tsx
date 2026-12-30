"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { useTr } from "@/components/Language";
import { LinkField } from "@/components/ShareLink";
import {
  dangerButton,
  linkClass,
  Notice,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, type Portfolio, useApi } from "@/lib/client-api";
import type { Share } from "@/lib/shared";
import { usePortfolio } from "@/lib/use-portfolio";

/** Turns the private link of a portfolio on and off, or of all of them together. */
export function SharePortfolio({
  portfolio,
  onClose,
}: {
  portfolio?: Portfolio;
  onClose: () => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { scoped } = usePortfolio();
  const path = scoped("/api/shares");
  const { data, error } = useApi<{ data: Share | null }>(path);
  const [wantsGain, setWantsGain] = useState(false);
  const [isStopping, setStopping] = useState(false);
  const share = data?.data;
  const showsGain = share ? share.showsGain : wantsGain;

  const onSuccess = () => queryClient.invalidateQueries({ queryKey: [path] });
  const save = useMutation({
    mutationFn: (gain: boolean) => api(path, "PUT", { showsGain: gain }),
    onSuccess,
  });
  const stop = useMutation({
    mutationFn: () => api(path, "DELETE"),
    onSuccess: async () => {
      await onSuccess();
      setStopping(false);
    },
  });
  const failure = save.error ?? stop.error;

  return (
    <Dialog title={tr("Share by private link")} onClose={onClose}>
      <div className="space-y-5">
        <p className="text-soft">
          {portfolio
            ? tr(
                "Whoever has the link sees which coins are in {0} and how it is divided right now, in percent.",
                portfolio.name
              )
            : tr(
                "Whoever has the link sees which coins are in all your portfolios together and how they are divided right now, in percent."
              )}{" "}
          {tr("Never amounts, your wallets or who you are. Search engines don't list it.")}
        </p>
        {error && !data ? (
          <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
        ) : !data ? (
          <Skeleton className="h-28" />
        ) : (
          <>
            <label className="flex items-center gap-2 text-[0.9375rem]">
              <input
                type="checkbox"
                checked={showsGain}
                disabled={save.isPending}
                onChange={(e) =>
                  share ? save.mutate(e.target.checked) : setWantsGain(e.target.checked)
                }
                className="h-5 w-5 shrink-0 accent-accent"
              />
              {tr("Also show how much it gained since you bought, in percent")}
            </label>
            {share ? (
              <>
                <LinkField
                  url={`${window.location.origin}/shared#${share.key}`}
                  label={tr("Private link")}
                />
                <p className="text-sm text-mute">
                  {tr("Anyone it is passed on to can open it as well, until you turn it off.")}
                </p>
                {isStopping ? (
                  <div className="space-y-3">
                    <p className="text-[0.9375rem]">
                      {tr(
                        "Everyone who has this link sees nothing anymore. If you share again, that is a new link."
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => stop.mutate()}
                        disabled={stop.isPending}
                        className={dangerButton}
                      >
                        {tr("Turn the link off")}
                      </button>
                      <button onClick={() => setStopping(false)} className={secondaryButton}>
                        {tr("Cancel")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                    <a href={`/shared#${share.key}`} target="_blank" className={linkClass}>
                      {tr("See what others see")}
                    </a>
                    <button onClick={() => setStopping(true)} className={secondaryButton}>
                      {tr("Stop sharing")}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => save.mutate(wantsGain)}
                disabled={save.isPending}
                className={primaryButton}
              >
                {tr("Make a link")}
              </button>
            )}
          </>
        )}
        {failure && <Notice tone="error">{tr.any(errorMessage(failure))}</Notice>}
      </div>
    </Dialog>
  );
}
