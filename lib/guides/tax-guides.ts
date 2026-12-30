import type { TaxMethod } from "@/lib/tax-report";

/** The guide for each country whose taxes Folioheron can work out, with where its tax office explains them. */
const COUNTRIES = {
  first: ["crypto-taxes-in-the-united-states", "https://www.irs.gov/filing/digital-assets"],
  uk: [
    "crypto-taxes-in-the-united-kingdom",
    "https://www.gov.uk/guidance/check-if-you-need-to-pay-tax-when-you-sell-cryptoassets",
  ],
  average: ["crypto-taxes-in-canada", "https://www.canada.ca/en/revenue-agency.html"],
  germany: ["crypto-taxes-in-germany", "https://www.bundesfinanzministerium.de"],
  australia: ["crypto-taxes-in-australia", "https://www.ato.gov.au"],
  spain: ["crypto-taxes-in-spain", "https://sede.agenciatributaria.gob.es"],
  france: ["crypto-taxes-in-france", "https://www.impots.gouv.fr"],
  portugal: ["crypto-taxes-in-portugal", "https://www.portaldasfinancas.gov.pt"],
  brazil: ["crypto-taxes-in-brazil", "https://www.gov.br/receitafederal"],
} as const satisfies Record<TaxMethod, readonly [string, string]>;

export type TaxGuideId = (typeof COUNTRIES)[keyof typeof COUNTRIES][0];
export const TAX_GUIDES: TaxGuideId[] = Object.values(COUNTRIES).map(([id]) => id);

export const taxGuideOf = (method: TaxMethod): TaxGuideId => COUNTRIES[method][0];

/** The website of the tax office a guide is about. Null for a guide that isn't about one country. */
export const taxOfficeOf = (id: string): string | null =>
  Object.values(COUNTRIES).find(([guide]) => guide === id)?.[1] ?? null;
