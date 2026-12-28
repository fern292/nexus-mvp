"use client";

import { DeviceChoice } from "@/components/DeviceChoice";
import { useTr } from "@/components/Language";
import { barColors, LOOK_COOKIE, LOOKS, readLook, type LookChoice as Choice } from "@/lib/look";
import { looks } from "@/lib/theme";

const LABELS: Record<Choice, string> = {
  dark: "Dark",
  light: "Light",
  device: "Same as my device",
};

/** The bar a phone draws around the page follows right away too. */
function paintBar(choice: Choice) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => tag.remove());
  for (const { color, ...rest } of barColors(choice)) {
    const tag = document.createElement("meta");
    tag.name = "theme-color";
    tag.content = color;
    if ("media" in rest) tag.media = rest.media;
    document.head.append(tag);
  }
}

/** Light words on dark or dark words on light, on this device. */
export function LookChoice() {
  const tr = useTr();
  const half = ({ grounds, inks }: typeof looks.dark) => (
    <span
      style={{ background: grounds.panel, color: inks.ink }}
      className="flex-1 px-2 py-1 font-semibold"
    >
      {tr("Aa")}
    </span>
  );
  return (
    <DeviceChoice
      title={tr("Light or dark")}
      hint={tr("Light is often easier to read outdoors. For all of Folioheron, on this device.")}
      attribute="look"
      cookie={LOOK_COOKIE}
      read={readLook}
      onChoose={paintBar}
      options={LOOKS.map((value) => ({
        value,
        label: tr(LABELS[value]),
        sample: (
          <span className="flex overflow-hidden rounded-lg border border-edge">
            {value !== "light" && half(looks.dark)}
            {value !== "dark" && half(looks.light)}
          </span>
        ),
      }))}
    />
  );
}
