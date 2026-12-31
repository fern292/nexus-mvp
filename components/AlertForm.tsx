"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { TokenDetails, TokenPicker } from "@/components/TokenSearch";
import { inputClass, Notice, primaryButton, quietButton, secondaryButton } from "@/components/ui";
import {
  FEE_NETWORKS,
  hasNoLevel,
  isAboutFee,
  isAboutCost,
  isAboutYear,
  isAboutToken,
  isPercent,
  isRise,
  readWait,
  TYPES,
  WAITS,
  type WaitMethod,
  type Alert,
  type AlertType,
} from "@/lib/alert-text";
import { Select } from "@/components/PortfolioPicker";
import { useTaxMethod } from "@/lib/use-tax-method";
import { api, errorMessage, useApi, type FoundToken } from "@/lib/client-api";
import { type NetworkFees } from "@/lib/fee-list";
import { DOLLARS } from "@/lib/currency";

/** A token in a portfolio. Offered first, though an alert can watch any other too. */
interface HeldToken {
  contract: string;
  name: string | null;
  symbol: string | null;
  priceUsd: number | null;
}

const WAIT_NOTES: Record<WaitMethod, string> = {
  first: "The US usually taxes a gain less on coins you kept for more than a year.",
  germany: "In Germany, coins you kept for more than a year are tax-free.",
  australia:
    "In Australia, half of the gain doesn't count on coins you kept for at least 12 months.",
  portugal: "In Portugal, coins you kept for 365 days or more are tax-free.",
};

/** What sending costs now, to pick a level by. */
function FeeNow({ contract }: { contract: string }) {
  const tr = useTr();
  const { data } = useApi<NetworkFees>("/api/market/fees");
  const fee = data?.data.find(
    (f) => f.contract === contract && FEE_NETWORKS.some((n) => n.name === f.name)
  );
  return (
    <p className="text-sm text-mute">
      {fee && fee.coin !== null && fee.price !== null && (
        <>{tr("A plain transaction costs about {0} now.", tr.price(fee.coin * fee.price))} </>
      )}
      {tr(
        "Sending a stablecoin on Ethereum costs about three times as much, and using an app more. You hear about it twice a day at most."
      )}
    </p>
  );
}

/** Make an alert. For one token when it is given, and otherwise for any the visitor picks. */
export function AlertForm({
  coin,
  onClose,
  onCreated,
}: {
  coin?: FoundToken;
  onClose: () => void;
  onCreated?: (alert: Alert) => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data: held } = useApi<{ data: HeldToken[] }>("/api/alerts/tokens");
  const [type, setType] = useState<AlertType>("PRICE_ABOVE");
  const [token, setToken] = useState<FoundToken | null>(coin ?? null);
  const [threshold, setThreshold] = useState("");
  // Whoever chose a country for the tax report probably wants the same one here.
  const [method] = useTaxMethod();
  const [chosen, setChosen] = useState<WaitMethod | null>(null);
  const [network, setNetwork] = useState(FEE_NETWORKS[0].contract);
  const wait = chosen ?? readWait(method);

  const create = useMutation({
    mutationFn: () =>
      api<{ data: Alert }>("/api/alerts", "POST", {
        type,
        contract: isAboutToken(type) ? token?.contract : isAboutFee(type) ? network : undefined,
        threshold,
        currency: tr.currency.code,
        ...(type === "LONG_TERM" && { wait }),
      }),
    onSuccess: async ({ data }) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      onCreated?.(data);
      onClose();
    },
  });

  const needsToken = isAboutToken(type);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate();
      }}
      className="space-y-5"
    >
      <fieldset>
        <legend className="mb-2 text-[0.9375rem] font-medium text-soft">
          {tr("Tell me when")}
        </legend>
        <div className={`grid gap-2 ${coin ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {TYPES.filter((t) => !coin || isAboutToken(t.value)).map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={type === t.value}
              onClick={() => {
                setType(t.value);
                setThreshold("");
              }}
              className={`rounded-xl border p-3 text-left text-[0.9375rem] transition-colors ${
                type === t.value
                  ? "border-accent bg-raised text-ink"
                  : "border-edge text-soft hover:border-ink"
              }`}
            >
              <span className="block font-medium">{tr(t.label)}</span>
              <span className="mt-0.5 block text-sm text-mute">{tr(t.description)}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {type === "COINS_LEFT" && (
        <p className="text-sm text-mute">
          {tr(
            "Less than $1 doesn't set it off, as that is mostly a network fee. Folioheron can only tell you. It can't stop or take back a transaction."
          )}
        </p>
      )}
      {type === "LONG_TERM" && (
        <div className="space-y-2">
          <label htmlFor="alert-wait" className="block text-[0.9375rem] font-medium text-soft">
            {tr("Whose taxes")}
          </label>
          <Select
            id="alert-wait"
            value={wait}
            onChange={(e) => setChosen(readWait(e.target.value))}
            className="w-full sm:w-64"
          >
            {Object.entries(WAITS).map(([key, name]) => (
              <option key={key} value={key}>
                {tr(name)}
              </option>
            ))}
          </Select>
          <p className="text-sm text-mute">{tr(WAIT_NOTES[wait])}</p>
          <p className="text-sm text-mute">
            {tr(
              "This goes by the purchases you wrote down, the ones you bought first counting as sold first. Less than $10 doesn't set it off. It's a record to help you, not tax advice."
            )}
          </p>
        </div>
      )}
      {type === "TOTAL_ROUND" && (
        <p className="text-sm text-mute">
          {tr(
            "You hear about each number once, such as $1,000, $2,500, $5,000 and $10,000, in the currency you see now. It goes by what you have, so buying more counts too."
          )}
        </p>
      )}
      {type === "STABLE_SLIP" && (
        <p className="text-sm text-mute">
          {tr(
            "It watches every coin you have that was at $1 on most days of the past year, so you don't have to pick one. You hear about it at $0.99, and again if it falls to $0.95."
          )}
        </p>
      )}
      {isAboutCost(type) && (
        <p className="text-sm text-mute">
          {tr(
            "It goes by the purchases you wrote down for the coin, at their average price. Without one, it can't tell you anything."
          )}
        </p>
      )}
      {isAboutYear(type) && (
        <p className="text-sm text-mute">
          {tr(
            "It compares the price now with one price for each day of the year before. After it told you, it waits until the price has gone back by 5%."
          )}
        </p>
      )}
      {(needsToken || !hasNoLevel(type)) && (
        <div className="space-y-4">
          {needsToken && (
            <div>
              <p className="mb-2 text-[0.9375rem] font-medium text-soft">{tr("Token")}</p>
              {token ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <TokenDetails token={token} />
                    {!coin && (
                      <button type="button" onClick={() => setToken(null)} className={quietButton}>
                        {tr("Change")}
                      </button>
                    )}
                  </div>
                  {token.priceUsd === null && (
                    <Notice tone="warning">
                      {tr(
                        "Folioheron has no price for this token now. The alert can only fire once there is one."
                      )}
                    </Notice>
                  )}
                </div>
              ) : (
                <TokenPicker
                  label={tr("Find a token to watch")}
                  held={(held?.data ?? []).map((t) => ({
                    ...t,
                    name: t.name ?? "",
                    symbol: t.symbol ?? "",
                    listed: true,
                  }))}
                  onPick={setToken}
                />
              )}
            </div>
          )}
          {isAboutFee(type) && (
            <div className="space-y-2">
              <label
                htmlFor="alert-network"
                className="block text-[0.9375rem] font-medium text-soft"
              >
                {tr("Network")}
              </label>
              <Select
                id="alert-network"
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="w-full sm:w-64"
              >
                {FEE_NETWORKS.map(({ name, contract }) => (
                  <option key={contract} value={contract}>
                    {name}
                  </option>
                ))}
              </Select>
              <FeeNow contract={network} />
            </div>
          )}
          {!hasNoLevel(type) && (
            <div className="sm:max-w-sm">
              <label
                htmlFor="alert-threshold"
                className="block text-[0.9375rem] font-medium text-soft"
              >
                {type === "COST_ABOVE"
                  ? tr("Percent above what you paid")
                  : type === "COST_BELOW"
                    ? tr("Percent below what you paid")
                    : isRise(type)
                      ? tr("Rise in percent")
                      : isPercent(type)
                        ? tr("Drop in percent")
                        : isAboutFee(type)
                          ? tr("Fee in {0}", tr.currency.code)
                          : tr.currency.code === DOLLARS.code
                            ? tr("Price in dollars")
                            : tr("Price in {0}", tr.currency.code)}
              </label>
              <input
                id="alert-threshold"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                max={isRise(type) ? 1000 : isPercent(type) ? 100 : undefined}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={isPercent(type) ? "10" : ""}
                required={!isPercent(type)}
                className={`${inputClass} mt-2`}
              />
              {!needsToken && isPercent(type) && (
                <p className="mt-1 text-sm text-mute">
                  {tr("It goes by prices, so buying or selling doesn't set it off.")}
                </p>
              )}
              {token?.priceUsd != null && !isPercent(type) && (
                <p className="mt-1 text-sm text-mute">
                  {tr("Now at {0}", tr.price(token.priceUsd))}
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {create.error && <Notice tone="error">{tr.any(errorMessage(create.error))}</Notice>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={create.isPending || (needsToken && !token)}
          className={primaryButton}
        >
          {create.isPending ? tr("Creating...") : tr("Create alert")}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
    </form>
  );
}
