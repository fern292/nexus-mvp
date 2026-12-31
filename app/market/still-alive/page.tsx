import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { STILL_ALIVE } from "@/lib/still-alive";
import { StillAliveView } from "./view";

export const generateMetadata = publicPage({
  path: STILL_ALIVE,
  title: "Is this coin dead or alive?",
  description:
    "See the signs that a crypto coin was given up: how much is traded, how far it fell from its record, and whether it still has a website and code.",
});

export default async function StillAlivePage({
  searchParams,
}: {
  searchParams: Promise<{ coin?: string | string[] }>;
}) {
  const { coin } = await searchParams;
  return (
    <OpenToAll>
      <StillAliveView start={typeof coin === "string" && coin ? coin.slice(0, 100) : "bitcoin"} />
    </OpenToAll>
  );
}
