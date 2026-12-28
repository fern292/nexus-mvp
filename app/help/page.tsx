import { pageTitle } from "@/lib/language-server";
import { HelpView } from "./view";

export const generateMetadata = pageTitle("Help");

export default function HelpPage() {
  return <HelpView />;
}
