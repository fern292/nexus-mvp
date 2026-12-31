import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { SCAMMED } from "@/lib/scammed";
import { ScammedView } from "./view";

export const generateMetadata = publicPage({
  path: SCAMMED,
  title: "I was scammed with crypto. What now?",
  description:
    "What to do in the first hour after a crypto scam, what to keep as proof, and where to report it in your country.",
});

export default function ScammedPage() {
  return (
    <OpenToAll>
      <ScammedView />
    </OpenToAll>
  );
}
