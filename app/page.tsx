import { publicPage } from "@/lib/language-server";
import { HomeView } from "./view";

export const generateMetadata = publicPage({
  path: "/",
  title: "Folioheron: crypto portfolio tracker and alerts",
  description:
    "All your crypto in one place: what it's worth, what you paid for it, and alerts when something happens. Free, and it never touches your coins.",
  isWholeTitle: true,
});

export default function HomePage() {
  return <HomeView />;
}
