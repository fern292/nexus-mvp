import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { MOOD } from "@/lib/mood";
import { storedMood } from "@/lib/read-mood";
import { MoodView } from "./view";

export const generateMetadata = publicPage({
  path: MOOD,
  title: "Is the crypto market fearful or greedy?",
  description:
    "One number from 0 to 100 for the mood of the crypto market today, with the four things it is made of explained in plain words, and how it was over the last year.",
});

export default async function MoodPage() {
  const known = await firstLook([
    {
      key: ["/api/market/mood"],
      read: async () => {
        const data = await storedMood();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <MoodView />
    </OpenToAll>
  );
}
