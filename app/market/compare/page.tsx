import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { CompareCoinsView } from "./view";

export const generateMetadata = pageTitle("Compare two coins");

type Props = { searchParams: Promise<{ a?: string | string[]; b?: string | string[] }> };

const read = (value: string | string[] | undefined) =>
  typeof value === "string" && value.length > 0 && value.length <= 100 ? value : null;

export default async function CompareCoinsPage({ searchParams }: Props) {
  const asked = await searchParams;
  const a = read(asked.a) ?? "bitcoin";
  const b = read(asked.b);
  const other = a === "ethereum" ? "bitcoin" : "ethereum";
  return (
    <RequireSession>
      <CompareCoinsView start={[a, b && b !== a ? b : other]} />
    </RequireSession>
  );
}
