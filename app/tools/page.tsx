import { publicPage } from "@/lib/language-server";
import { TOOLS } from "@/lib/tools";
import { ToolsView } from "./view";

export const generateMetadata = publicPage({
  path: TOOLS,
  title: "Free crypto calculators and tools",
  description:
    "Every calculator and list in one place: profit, staking, converter, network fees, stablecoins, the Bitcoin halving and more. Free, and most work without an account.",
});

export default function ToolsPage() {
  return <ToolsView />;
}
