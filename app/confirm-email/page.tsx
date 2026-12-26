import type { Metadata } from "next";
import { ConfirmEmail } from "./view";

export const metadata: Metadata = {
  title: "Confirm email",
  referrer: "no-referrer",
  robots: { index: false },
};

export default async function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return <ConfirmEmail token={typeof token === "string" ? token : ""} />;
}
