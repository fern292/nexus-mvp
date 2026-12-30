import { pageTitle } from "@/lib/language-server";
import { UnsubscribeView } from "./view";

export const generateMetadata = pageTitle("Emails from Folioheron");

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string | string[] }>;
}) {
  const { u } = await searchParams;
  return <UnsubscribeView token={typeof u === "string" ? u : ""} />;
}
