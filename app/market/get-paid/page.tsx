import { OpenToAll } from "@/components/SignIn";
import { GET_PAID } from "@/lib/get-paid";
import { publicPage } from "@/lib/language-server";
import { GetPaidView } from "./view";

export const generateMetadata = publicPage({
  path: GET_PAID,
  title: "Get paid in crypto with a QR code",
  description:
    "Make a payment request for Bitcoin, Ethereum, USDC, Solana and more: type your address and an amount in your own money, and let the other side scan the code. Free, without an account.",
});

export default function GetPaidPage() {
  return (
    <OpenToAll>
      <GetPaidView />
    </OpenToAll>
  );
}
