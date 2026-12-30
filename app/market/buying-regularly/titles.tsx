import type { Every } from "@/lib/buying-plan";
import type { Tr } from "@/lib/language";

/** The question about a coin, in words. */
export const askedOf = (tr: Tr, coin: string, every: Every) =>
  ({
    week: tr("What if I had bought {0} every week?", coin),
    "two-weeks": tr("What if I had bought {0} every two weeks?", coin),
    month: tr("What if I had bought {0} every month?", coin),
  })[every];

/** The same with an amount, for whoever gets a link to it. */
export const askedWith = (tr: Tr, amount: string, coin: string, every: Every) =>
  ({
    week: tr("What if you had bought {0} of {1} every week?", amount, coin),
    "two-weeks": tr("What if you had bought {0} of {1} every two weeks?", amount, coin),
    month: tr("What if you had bought {0} of {1} every month?", amount, coin),
  })[every];
