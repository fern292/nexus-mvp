import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SellView } from "./view";

export const generateMetadata = pageTitle("What if I sold today?");

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ coin?: string | string[] }>;
}) {
  const { coin } = await searchParams;
  return (
    <RequireSession>
      <SellView first={typeof coin === "string" ? coin : ""} />
    </RequireSession>
  );
}
