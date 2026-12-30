import { useQuery } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { linkClass } from "@/components/styles";
import { Panel } from "@/components/ui";
import { api, type SafetyAnswer, type Sign } from "@/lib/client-api";

function useSignText() {
  const tr = useTr();
  return ({ id, percent = 0 }: Sign): string => {
    switch (id) {
      case "cannot-sell":
        return tr("People who buy it may not be able to sell it again.");
      case "scam":
        return tr("It is known for being sent to strangers to trick them.");
      case "copy":
        return tr("It pretends to be another, well-known coin.");
      case "can-take":
        return tr("Its makers can change how much of it you have, or take it away.");
      case "stuck":
        return tr("It can't be sent on or sold.");
      case "sell-fee":
        return tr("Selling it costs a fee of {0}%, on top of the usual ones.", percent);
      case "buy-fee":
        return tr("Buying it costs a fee of {0}%, on top of the usual ones.", percent);
      case "sell-part":
        return tr("You can't sell all of it at once.");
      case "can-stop":
        return tr("Its makers can stop everyone from sending or selling it.");
      case "can-block":
        return tr("Its makers can block single wallets from sending or selling it.");
      case "can-raise-fee":
        return tr("Its makers can raise the fee for buying and selling.");
      case "can-make-more":
        return tr("Its makers can create more of it at any time, which can push the price down.");
      case "hidden-code":
        return tr("Its makers don't show how it works, so nobody can check it.");
      case "hidden-owner":
        return tr("It hides who controls it.");
    }
  };
}

/** What the safety service found, in plain words. Nothing for coins it can't look at. */
export function CoinSafety({ name, answer }: { name: string; answer: SafetyAnswer }) {
  const tr = useTr();
  const textOf = useSignText();
  if (answer.state === "none") return null;
  const safety = answer.state === "checked" ? answer.safety : null;
  const isDanger = safety?.level === "danger";
  const title = !safety
    ? null
    : isDanger
      ? tr("This coin shows signs of a scam")
      : safety.level === "caution"
        ? tr("Some things to know before you buy")
        : tr("No warning signs found");
  return (
    <Panel title={tr("Safety check")} className={isDanger ? "ring-2 ring-loss" : ""}>
      <div className="max-w-prose space-y-3 text-[0.9375rem]">
        {title && (
          <p
            className={`flex items-center gap-2 text-lg font-medium ${
              isDanger ? "text-loss" : safety?.level === "caution" ? "text-warn" : "text-ink"
            }`}
          >
            {safety?.level !== "clear" && <Icon name="warning" className="h-6 w-6 shrink-0" />}
            {title}
          </p>
        )}
        {safety && safety.signs.length > 0 && (
          <ul className="list-disc space-y-1.5 pl-5">
            {safety.signs.map((sign) => (
              <li key={sign.id}>{textOf(sign)}</li>
            ))}
          </ul>
        )}
        {isDanger && (
          <p>
            {tr(
              "Don't buy it. If it turned up in your wallet by itself, leave it alone and don't open any website it names."
            )}
          </p>
        )}
        {answer.state === "unknown" && (
          <p>{tr("Nobody has checked {0} yet. Be careful with coins that nobody knows.", name)}</p>
        )}
        {answer.state === "later" && (
          <p className="text-mute">
            {tr("This can't be checked just now. It will appear here once it can.")}
          </p>
        )}
        <p className="text-sm text-mute">
          {safety && tr("Looked at on {0}.", safety.network)}{" "}
          {tr.rich(
            "An automatic check by <0>GoPlus</0>. When it says that a coin can't be sold, Honeypot.is tries that too. Both can miss things or be wrong, and they don't say whether the price will rise.",
            (s) => (
              <a
                href="https://gopluslabs.io"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                {s}
              </a>
            )
          )}
        </p>
      </div>
    </Panel>
  );
}

/** Whether a coin someone is about to add shows signs of a scam, and which. Null when it doesn't. */
export function useDanger(contract: string | undefined): Sign[] | null {
  const path = `/api/tokens/risk?contract=${encodeURIComponent(contract ?? "")}`;
  const { data } = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: SafetyAnswer }>(path),
    enabled: !!contract,
    staleTime: 10 * 60 * 1000,
  });
  const answer = data?.data;
  return answer?.state === "checked" && answer.safety.level === "danger"
    ? answer.safety.signs
    : null;
}

/** Said before a coin is added, for whoever was sent it or was told to buy it. */
export function DangerNote({ signs }: { signs: Sign[] }) {
  const tr = useTr();
  const textOf = useSignText();
  return (
    <div role="alert" className="rounded-xl p-4 text-[0.9375rem] ring-2 ring-loss">
      <p className="flex items-center gap-2 font-medium text-loss">
        <Icon name="warning" className="h-6 w-6 shrink-0" />
        {tr("This coin shows signs of a scam")}
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {signs.map((sign) => (
          <li key={sign.id}>{textOf(sign)}</li>
        ))}
      </ul>
      <p className="mt-2">
        {tr("Don't buy it. If you already have it, you can still add it to keep track of it.")}
      </p>
    </div>
  );
}
