import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedStaking } from "@/lib/read-staking";
import { readStakingQuestion, STAKING } from "@/lib/staking";
import { StakingView } from "./view";

export const generateMetadata = publicPage({
  path: STAKING,
  title: "Staking calculator",
  description:
    "See what staking Ethereum, Solana and other coins could earn in a year, at the rates of today, and what is left of it when the price falls.",
});

export default async function StakingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const asked = readStakingQuestion(await searchParams);
  const [money, known] = await Promise.all([
    completeMoney(asked),
    firstLook([
      {
        key: ["/api/market/staking"],
        read: async () => {
          const data = await storedStaking();
          return data && { data };
        },
      },
    ]),
  ]);
  // A rate without a coin is for one that isn't in the list.
  const coin = asked.coin ?? (asked.rate === undefined ? "ethereum" : null);
  return (
    <OpenToAll known={known}>
      <StakingView start={{ ...money, coin, rate: asked.rate ?? null }} />
    </OpenToAll>
  );
}
