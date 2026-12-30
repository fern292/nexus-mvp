import { inParts } from "@/lib/guides/taxes/parts";

const guide = inParts([
  "What is taxed",
  "How much",
  "How a gain is worked out",
  "If you lost money",
  "Rewards and staking",
  "How to report it",
]);

export const en = {
  "crypto-taxes-in-the-united-states": guide(
    "How is crypto taxed in the United States?",
    "You owe tax when you sell, swap or spend coins that went up. Keep them for more than a year, and the rate is usually lower.",
    "Selling coins for dollars, swapping one coin for another and paying with coins all count as a sale. Buying with dollars, holding, and moving coins between your own wallets don't.",
    "Coins you kept for more than a year are taxed at 0%, 15% or 20%, depending on your income. Coins you kept for a year or less are taxed like your salary. People with a high income pay 3.8% on top, and many states tax gains too.",
    "It is what you got, less what those coins cost you, fees included. Since 2025 this is worked out for each wallet or exchange on its own. The coins you bought first count as sold first, unless you picked others before the sale.",
    "Losses come off your gains first, and then up to $3,000 a year off your other income. What is left counts in later years. At the end of 2026 you could still sell at a loss and buy the coin back right away, but Congress was working on a law against that.",
    "They count as income on the day you get them, for what they are worth that day. That is also what they cost you when you sell them later.",
    "Each sale goes on Form 8949 and the totals on Schedule D, usually by April 15. Form 1040 also asks everyone whether they had anything to do with digital assets. Exchanges now send Form 1099-DA, so compare your numbers with it."
  ),
  "crypto-taxes-in-the-united-kingdom": guide(
    "How is crypto taxed in the United Kingdom?",
    "You pay Capital Gains Tax when you sell, swap, spend or give away coins that went up. The first £3,000 of gains in a year is free.",
    "Selling coins for pounds, swapping one coin for another, paying with coins, and giving them to someone other than your husband, wife or civil partner. Buying, holding and moving coins between your own wallets don't count.",
    "In the 2026/27 tax year the first £3,000 of all your gains together is tax-free. Above that you pay 18%, or 24% on the part that goes above the basic rate band of income tax.",
    "Coins you sell are matched with those you bought the same day, then with those you bought in the 30 days after, and then with all the others at their average cost.",
    "Losses come off your gains of the same year, and what is left off those of later years. You have to report a loss to HMRC, and you have up to four years after the end of the tax year for that.",
    "They usually count as income on the day you get them, for what they are worth in pounds. When you sell them later, only what they gained since then is taxed as a gain.",
    "The tax year ends on April 5. You report online by January 31 after it, with a Self Assessment tax return. That is needed when you owe tax. If you already fill one in, it is also needed when you sold for more than £50,000 in all."
  ),
  "crypto-taxes-in-canada": guide(
    "How is crypto taxed in Canada?",
    "You owe tax when you sell, swap, spend or give away coins that went up. Half of the gain is added to your income.",
    "Selling coins for dollars, swapping one coin for another, paying with coins and giving them away. Buying, holding and moving coins between your own wallets don't count.",
    "Half of your gain is added to your income and taxed at your usual rate. If you trade so much that the tax office sees it as a business, all of it counts.",
    "Every coin counts as costing the average of all you had of it, wherever you kept it. Buying more changes that average, and selling doesn't.",
    "Half of a loss comes off your gains, but not off your salary. You can use it for the three years before, or any later year. A loss doesn't count right away if you buy the same coin within 30 days before or after the sale and still have it.",
    "They usually count as income on the day you get them, for what they are worth that day. That is also what they cost you when you sell them later.",
    "Gains go on Schedule 3 of your tax return, usually by April 30. If you have property abroad that cost more than $100,000 in all, you may also need Form T1135. Coins at a foreign exchange can be part of that."
  ),
  "crypto-taxes-in-germany": guide(
    "How is crypto taxed in Germany?",
    "Coins you kept for more than a year are tax-free. If you sell sooner, gains are taxed like your salary once they reach €1,000 in a year.",
    "Selling coins for euros, swapping one coin for another and paying with coins, but only within a year of buying them. After that a sale is tax-free, however large the gain.",
    "Gains on coins you kept for a year or less are taxed at your own income tax rate. If all your private sales in a year made less than €1,000, you owe nothing. From €1,000 on, all of it is taxed.",
    "The coins you bought first count as sold first, in each wallet or exchange on its own. The average cost is allowed too, if you stay with it for that wallet.",
    "A loss on coins you kept for a year or less only comes off gains from other private sales, of this year or another. After more than a year a loss doesn't count at all.",
    "They count as income for what they are worth on the day you get them. If all of it stays under €256 in a year, it is tax-free. Those coins then have a year of their own before you can sell them tax-free.",
    "Gains and rewards go on the form called Anlage SO, usually by July 31 of the next year. The finance ministry has proposed to tax coins bought from 2027 on however long you keep them. That wasn't law at the end of December 2026, so check it before you count on the year."
  ),
  "crypto-taxes-in-australia": guide(
    "How is crypto taxed in Australia?",
    "You owe tax when you sell, swap, spend or give away coins that went up. After 12 months, only half of the gain usually counts.",
    "Selling coins for dollars, swapping one coin for another, paying with coins and giving them away. Buying, holding and moving coins between your own wallets don't count.",
    "Your gain is added to your income and taxed at your usual rate. For coins you kept for at least 12 months, only half of it counts. From July 1, 2027 that discount makes way for one that follows inflation, with a tax of at least 30% on such gains.",
    "It is what you got, less what those coins cost you, fees included. When your records show which coins you sold, you may choose them. Otherwise people usually count the ones they bought first.",
    "Losses come off your gains before the half is taken, and what is left counts in any later year. They don't come off your salary. The tax office can refuse a loss when you soon buy the same coin back only for the tax.",
    "They count as income on the day you get them, for what they are worth that day. That is also what they cost you when you sell them later.",
    "The tax year ends on June 30, and your tax return is usually due by October 31. The tax office gets data from exchanges, so it often knows about your sales already."
  ),
  "crypto-taxes-in-spain": guide(
    "How is crypto taxed in Spain?",
    "You owe tax when you sell, swap or spend coins that went up, from 19% to 30%. How long you kept them doesn't matter.",
    "Selling coins for euros, swapping one coin for another and paying with coins. Buying, holding and moving coins between your own wallets don't count.",
    "What you gain in a year goes with your savings income. That is taxed at 19% up to €6,000, at 21% up to €50,000, at 23% up to €200,000, and at up to 30% above that.",
    "The coins you bought first count as sold first. All your wallets and exchanges count together for that.",
    "Losses come off gains of the same year first, and then off up to a quarter of your interest, dividends and staking. What is left counts in the next four years. If you soon buy the same coin back, the loss may have to wait.",
    "Staking counts as savings income in the year it comes in. Coins you got for free in some other way are usually taxed with your salary.",
    "Gains go in your yearly tax return, form 100, from April to June. If your coins at foreign exchanges were worth more than €50,000 at the end of the year, you may have to list them on form 721 by March 31."
  ),
  "crypto-taxes-in-france": guide(
    "How is crypto taxed in France?",
    "You owe tax when you turn coins into money or pay with them. Swapping one coin for another isn't taxed.",
    "Selling coins for euros or other money, and paying with coins. Swapping one coin for another isn't taxed, also when the other is a dollar coin such as USDC.",
    "Gains are taxed at 31.4% since 2026, or like your other income if you choose that. When all your sales of a year bring in €305 or less together, you owe nothing.",
    "France looks at all your coins as one. Say your coins cost you €4,000 in all and are worth €10,000. If you sell €1,000 of them, that is a tenth, so it cost you €400 and your gain is €600. What those particular coins cost you makes no difference.",
    "A loss only comes off gains on coins of the same year. What is left is lost.",
    "Rewards usually count as income when they come in. The rules aren't clear for every kind, so ask your tax office.",
    "Each sale goes on form 2086 and the result on form 2042 C, with your yearly tax return in spring. Accounts at foreign exchanges go on form 3916-bis, even in a year in which you sold nothing."
  ),
  "crypto-taxes-in-portugal": guide(
    "How is crypto taxed in Portugal?",
    "Coins you kept for 365 days or more are usually tax-free. If you sell sooner, the gain is taxed at 28%.",
    "Selling coins for euros, and paying with coins, within 365 days of buying them. Swapping one coin for another isn't taxed at that moment.",
    "The gain of the year is taxed at 28%, or like your other income if you choose that. After 365 days it is tax-free, unless the exchange or the buyer is in a country without a tax agreement with Portugal.",
    "The coins you bought first count as sold first, in each wallet or exchange on its own. After a swap, the new coin takes over what the old one cost you. Count its 365 days from the swap to be safe.",
    "Losses on coins you kept for less than 365 days come off gains of the same year. What is left only counts in the next five years if you choose to be taxed like for your other income.",
    "Staking that is paid in coins is usually only taxed when you sell those coins.",
    "Sales go in your yearly tax return, Modelo 3, from April to June. Those within 365 days go in Anexo G, or in Anexo J when the exchange is abroad. Later ones go in Anexo G1, even though you don't pay tax on them."
  ),
  "crypto-taxes-in-brazil": guide(
    "How is crypto taxed in Brazil?",
    "In a month in which you sell for R$35,000 or less, gains are tax-free. Above that you pay 15% or more, by the end of the next month.",
    "Selling coins for reais, swapping one coin for another and paying with coins. Buying, holding and moving coins between your own wallets don't count.",
    "Add up everything you sold in a month, not only what you gained. Up to R$35,000 you owe nothing. Above that, all gains of that month are taxed at 15%, and at up to 22.5% when they pass R$5 million. For coins at an exchange abroad it is 15% once a year, without the R$35,000.",
    "Each coin counts as costing the average of all you had of it, in reais. Buying more changes that average, and selling doesn't.",
    "At an exchange in Brazil or in your own wallet, a loss doesn't come off your gains. At an exchange abroad it does.",
    "There is no clear rule for every kind yet. Write down what they were worth in reais on the day you got them, and ask your accountant.",
    "The tax is due by the last working day of the next month, with a DARF under code 1897. Before the end of April 2026 that was 4600. In your yearly return, list each kind of coin that cost you R$5,000 or more. If you trade more than R$35,000 in a month without a Brazilian exchange, you also have to send the DeCripto form."
  ),
};
