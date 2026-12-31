import { CHECKUP_DAYS } from "@/lib/checkup-notes";
import { daysBefore } from "@/lib/price-moves";
import { readMoving } from "@/lib/read-moving";
import { readMix } from "@/lib/targets";
import { COMPARED, compareAll, type Together } from "@/lib/together";

/** How much someone's largest coins rise and fall together. */
export async function readTogether(userId: string): Promise<Together> {
  const { coins } = await readMix(userId);
  const days = daysBefore(CHECKUP_DAYS + 1);
  // A few more, as stablecoins among them don't count.
  const largest = coins.filter((c) => c.valueUsd > 0).slice(0, COMPARED + 5);
  return compareAll(await readMoving(largest, days), days.slice(1));
}
