import { publicPage } from "@/lib/language-server";
import { OpenToAll } from "@/components/SignIn";
import { CompareCoinsView } from "./view";

export const generateMetadata = publicPage({
  path: "/market/compare",
  title: "Compare two coins",
  description:
    "Put any two cryptocurrencies side by side: how each one did over a day, a month or a year, and how large they are.",
});

type Props = { searchParams: Promise<{ a?: string | string[]; b?: string | string[] }> };

const read = (value: string | string[] | undefined) =>
  typeof value === "string" && value.length > 0 && value.length <= 100 ? value : null;

export default async function CompareCoinsPage({ searchParams }: Props) {
  const asked = await searchParams;
  const a = read(asked.a) ?? "bitcoin";
  const b = read(asked.b);
  const other = a === "ethereum" ? "bitcoin" : "ethereum";
  return (
    <OpenToAll>
      <CompareCoinsView start={[a, b && b !== a ? b : other]} />
    </OpenToAll>
  );
}
