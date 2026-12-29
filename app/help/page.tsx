import { publicPage } from "@/lib/language-server";
import { HelpView } from "./view";

export const generateMetadata = publicPage({
  path: "/help",
  title: "Help",
  description:
    "How Folioheron works and how to start, explained in plain words, with the most used crypto terms.",
});

export default function HelpPage() {
  return <HelpView />;
}
