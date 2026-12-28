import type { Metadata } from "next";
import { HelpView } from "./view";

export const metadata: Metadata = { title: "Help" };

export default function HelpPage() {
  return <HelpView />;
}
