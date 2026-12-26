import type { Metadata } from "next";
import { ConfirmEmail } from "./view";

export const metadata: Metadata = {
  title: "Confirm email",
  referrer: "no-referrer",
  robots: { index: false },
};

export default function ConfirmEmailPage({ searchParams }: { searchParams: { token?: string } }) {
  return <ConfirmEmail token={typeof searchParams.token === "string" ? searchParams.token : ""} />;
}
