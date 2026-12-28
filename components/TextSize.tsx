"use client";

import { DeviceChoice } from "@/components/DeviceChoice";
import { useTr } from "@/components/Language";
import { readTextSize, TEXT_SIZE_COOKIE, TEXT_SIZES, type TextSize } from "@/lib/text-size";

const SIZES: Record<TextSize, { label: string; sample: string }> = {
  normal: { label: "Normal", sample: "text-base" },
  large: { label: "Large", sample: "text-xl" },
  largest: { label: "Largest", sample: "text-2xl" },
};

/** Makes everything in Folioheron larger, on this device. */
export function TextSize() {
  const tr = useTr();
  return (
    <DeviceChoice
      title={tr("Text size")}
      hint={tr("For all of Folioheron, on this device.")}
      attribute="text"
      cookie={TEXT_SIZE_COOKIE}
      read={readTextSize}
      options={TEXT_SIZES.map((value) => ({
        value,
        label: tr(SIZES[value].label),
        sample: <span className={`font-semibold ${SIZES[value].sample}`}>{tr("Aa")}</span>,
      }))}
    />
  );
}
