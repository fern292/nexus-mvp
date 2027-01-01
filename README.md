# Folioheron

Folioheron shows what your wallets on Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain, Avalanche, Bitcoin and Solana are worth and tells you when a token's price moves.
Sign in with MetaMask and keep several portfolios: some synced with your real wallets, others with
tokens and amounts you type in yourself. Get alerts in the app, or on your phone or computer while it is closed. Folioheron only
reads balances: it never asks to move funds.

![The portfolio page, with sample data](docs/screenshots/desktop-portfolio.png)

| All portfolios                                            | One kept by hand                                             |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| ![Portfolio page](docs/screenshots/desktop-portfolio.png) | ![A portfolio by hand](docs/screenshots/desktop-by-hand.png) |

<details>
<summary>More: adding a token, alerts, wallets, the landing page, and on a phone</summary>

![Adding a token by hand](docs/screenshots/desktop-add-token.png)

![Alerts page](docs/screenshots/desktop-alerts.png)

![Settings page](docs/screenshots/desktop-settings.png)

![Landing page](docs/screenshots/desktop-landing.png)

![Wallets page](docs/screenshots/desktop-wallets.png)

<img src="docs/screenshots/phone-home.png" alt="Home on a phone" width="300">
<img src="docs/screenshots/phone-by-hand.png" alt="A portfolio kept by hand, on a phone" width="300">
<img src="docs/screenshots/phone-alerts.png" alt="Alerts on a phone" width="300">

</details>

The screenshots show the demo, with made-up coins and test prices. The fonts are IBM Plex Sans and Mono, under the
[SIL Open Font License](app/fonts/LICENSE.txt).

## What it does

- **Portfolios:** as many as twenty, each with its own name, value and history. Look at one, or at
  all of them together.
- **By hand or synced, your choice:** search for a token by symbol, name or contract address and
  type in how much you have, or sync the portfolio with one or more wallets. Typed amounts never
  change because of a wallet. Turning sync on hides them, and turning it off brings them back.
- **Holdings:** one line for each coin, which opens to show where it is, with price, the last seven days, 24-hour change, value and share of the total. Search,
  sort, or look at one wallet. Press a coin for its own page, where you can write down when you
  bought or sold it and for how much. Folioheron suggests what it cost that day, and shows your average price
  and what you gained or lost since, for each coin and for the whole portfolio, and what your sales made. The
  coin's price chart marks both. In a portfolio kept by hand a purchase adds to
  what you have and a sale takes from it. A wallet's amount comes from Ethereum, so there Folioheron points
  out when the two don't match. Purchases and sales can also be brought in from the files Coinbase,
  Binance, Kraken, the Crypto.com app, Gemini, OKX and Bybit let you download, as CSV or Excel, or from a simple table. Your browser reads
  the file, and only the trades, deposits and withdrawals in it are sent to Folioheron. If you say where
  coins were sent or came from, those are written down as moves. Rewards and staking come along, counted at
  what they were worth that day. A switch on a Solana wallet writes down what its staked SOL earns
  about once a month, without importing it. Another, on any wallet but Bitcoin's, writes down each
  day's swaps the day after, at what the coins were worth that day. Folioheron also
  reads what a wallet swapped in the past, and fills in those purchases and sales. On Ethereum and its
  networks that needs an Alchemy key. Everything can be
  downloaded as an Excel file, with holdings,
  purchases and sales, and what sales made each year. A page of its own compares it all with the
  same dollars in Bitcoin or Ethereum, and with a free FRED key in the S&P 500. For taxes in the United States there is a
  report of each year's sales in which the coins bought first are sold first, in each wallet or
  exchange on its own as the IRS wants since 2025, split into coins kept
  for up to a year and for longer, and what came in as rewards, with an Excel file in
  the columns of Form 8949. The United Kingdom has a report of its own, which matches sales with
  purchases of the same day, then of the 30 days after, and then with the average of the rest, for each
  tax year from April 6. Coins that were moved to another wallet or exchange keep the day they
  were bought and what they cost: write a move down, or let Folioheron find those between your own wallets.
  For countries that count the average cost, such as Canada, the same report can be switched to that,
  with an Excel file of its own. Germany has a report in euros that tells coins kept for more than a
  year, which are tax-free there, from the others, and knows its limit of €1,000 a year. Australia has one in
  its own dollars for the tax year from July 1, which takes losses off first and then half off the gains on coins
  kept for 12 months or more. Spain has one where all places count together and only the year's gains and losses
  matter, and Portugal one that leaves coins kept for 365 days or more tax-free. France has one that looks at all
  coins as one, with their value on the day of each sale, for form 2086 and its limit of €305 a year. In France and
  Portugal swaps between coins aren't taxed: a sale and a purchase of the same value on the same day count as one, and
  the report lists them. Brazil has one in reais by month, with its limit of R$35,000. The United States, the
  average cost and the United Kingdom can be in US dollars, or in the currency
  chosen in Settings at the rate of each day. A loss counts in full even when the coin was bought back soon after.
- **What if I sold today?:** what selling everything, one coin or a part of it would bring in, and
  how much of the gain or loss US taxes would count as short-term or long-term, with the day the
  next coins become long-term. For the United Kingdom and Canada it goes by their rules, in pounds or
  Canadian dollars, and says how the sale adds to the UK's tax-free amount or to half of a gain in Canada.
  For Germany and Australia it says when coins become tax-free or get the discount, and what this year's sales
  would add to someone's income. Spain, France, Portugal and Brazil have their rules here too. Nothing is sold.
- **Losses you could use:** how much of each coin to sell today for the largest loss, and how far that
  would go in the United States: against this year's gains, against up to $3,000 of other income, and
  what is left for later years. For the other countries it follows their rules, in
  their own money. Coins can be left out one by one.
- **Buying back:** writing down a purchase within 30 days of a sale at a loss, or the other way round,
  says what that can mean for taxes, and the tax report lists those sales.
- **Target mix:** the share you want each coin to have, next to the share it has, with what to buy or
  sell to get there. Coins that drifted five points or more stand out, and a switch
  sends one notification when that happens.
- **Checkup:** what stands out about all coins together, in plain words: how much is in one coin, which coins rise and fall
  together, the worst day of the last 90 for what someone has now, how much is in stablecoins or outside the thousand largest coins,
  signs of a scam, coins of which more than a quarter is still to come, and coins far from the target mix. The limits are in `lib/checkup-notes.ts`. It says what it sees and never what to do.
- **What if a crash came?** `/portfolio/crash` puts what someone has now through four crashes of the past. Each coin gets the change its own price had
  between Bitcoin's highest and lowest day (`lib/crash-list.ts`). One without a price back then is counted like Ethereum, and the page says so.
- **Did I buy at a good time?** `/portfolio/timing` puts each purchase between the lowest and highest price its coin had in that calendar year
  (`lib/buy-timing.ts`). The average counts larger purchases for more. Rewards, gifts and stablecoins aren't in it.
- **Selling plan:** `/portfolio/sell-plan` keeps the prices at which someone wants to sell some of a coin, says what all of it would bring in, and tells them
  once when a price is reached (`lib/sell-steps.ts`). It never sells anything.
- **Loan watch:** `/portfolio/loans` keeps loans against coins and warns once when the price comes close to where the lender sells, and again when it gets
  there (`lib/loan-watch.ts`). When the price recovers, the next fall warns again.
- **Did I beat inflation?** `/portfolio/inflation` puts what was made on every purchase next to how much prices in American shops rose since (the consumer
  price index, through FRED, with the same key as the S&P 500).
- **Where are my coins kept?** `/portfolio/where-kept` asks for each wallet and portfolio whether an exchange has the keys, an app or a device,
  and shows what would be gone if one exchange failed.
- **Since your last visit:** after four hours away, the start page and the dashboard say what moved, what arrived and which alerts went off
  (`lib/last-visit.ts`). When someone was here is only kept in their own browser.
- **Money to set aside for taxes:** `/portfolio/set-aside` estimates what the sales and rewards of this and the last tax year may cost, by the rules
  of the tax report (`lib/set-aside.ts`). People type their own tax rate, which only their browser keeps.
- **A folder for your accountant:** `/portfolio/accountant` downloads a zip with the tax report of a year, all purchases and sales, and a page
  that explains them and says what is missing (`lib/write-folder.ts`). What someone has now isn't in it.
- **What needs fixing?** `/portfolio/fixing` lists what is missing in someone's records or doesn't add up, such as coins without a purchase
  (`lib/gaps.ts`), each with a button that leads to where it is put right.
- **What if I had never sold?** `/portfolio/never-sold` puts what was sold next to what those coins would be worth today (`lib/never-sold.ts`).
  What someone paid with or gave away isn't in it.
- **What have my coins earned?** `/portfolio/earned` adds up rewards and staking by month, year and coin (`lib/earned.ts`).
- **Do my coins move together?** `/portfolio/together` compares how the ten largest coins moved from day to day over three months, two by two
  (`lib/together.ts`). Stablecoins don't count.
- **What if I buy more?** `/portfolio/buy-more` works out someone's new average price before they buy (`lib/buy-more.ts`). It goes by the
  coins whose cost is known.
- **What did I spend?** `/portfolio/spent` lists coins someone paid with or gave away, with what they were worth then and would be now
  (`lib/spent.ts`). A sale says which it was. Paying counts as a sale in every tax report. A gift only does in the UK, Canada, Australia
  and Brazil, and in Spain when it had gained.
- **A sheet for the family:** `/portfolio/family-sheet` writes down what someone has and where, to print and keep with their papers, with advice
  for whoever never had a coin. They can add where the device or the papers are. That stays in the page, is never saved or sent, and
  anything that looks like a key or a recovery phrase is refused.
- **A goal:** what all coins together should be worth, with a day to get there if someone wants one.
  The portfolio page shows how far along it is and what is missing each month at today's prices. One
  notification says when it is reached, within a day at the latest for whoever isn't looking.
- **Buying regularly:** what buying a coin for the same amount every week, two weeks or month would have
  made over one to five years, next to spending it all on the first day. A reminder for such a plan
  comes at nine in the morning. Folioheron itself never buys anything.
- **Portfolio:** one page with what everything is worth over a day, a week, a month or a year, what
  was made or lost, which tokens moved it today, each coin, how it splits by token and by wallet, and
  what changed recently. Everything else someone can do with their coins is under it in four groups
  (`lib/portfolio-tools.ts`).
- **Market Watch:** the thousand largest coins with their price, how it moved in an hour, a day and
  a week, market cap, volume and circulating supply. Above them are the size of the whole market
  and the day's top gainers and losers. Search and sort them, look at one
  category such as stablecoins, AI or gaming, star the ones to watch,
  set an alert, put one in a portfolio, or add a coin that isn't there by its contract address on
  any network. Each coin has its own page, with its price over a day, a week, a month or a year,
  its key numbers, what it is, its links and contract addresses, and how much of it you have.
  Two coins can be compared side by side: how far each moved from the same start, and their size.
- **Year in review:** what someone bought, sold and earned in a year, what their sales made, month by
  month, which coins stood out, and what their wallets paid in network fees.
- **Notes:** a few words about a coin on its page: why you bought it, and what would make you sell. Both come back where you are
  about to sell: when writing down a sale, in the selling plan and on "What if I sold today?".
  With a day to be reminded of it, if you like: the reminder names the coin, not what you wrote.
  Private keys, recovery phrases and email addresses are refused, before they leave the browser.
  One page has all notes, and every reminder that is still to come.
- **Looking around without an account:** Market Watch, the coin pages, comparing two coins and
  the famous wallets are open to everyone. Starring a coin, an alert or a portfolio asks to sign in first.
- **Crypto today:** `/market/today` sums up the last 24 hours for anyone: how large the market is, the ten
  coins that rose and fell the most, the largest coins, and the largest moves by famous wallets.
- **All tools:** `/tools` lists every calculator and list with a sentence about each, and a field to find one, in someone's own language or in English.
  A new page belongs in `lib/tools.ts` as well, and `tests/unit/tools.test.ts` names the ones that are missing.
- **Converter:** `/market/convert` turns any coin on the list into one of more than seventy currencies and back, open to everyone.
  Each pair has an address of its own, such as `/market/convert/bitcoin-to-eur`, and search engines get those of the ten largest coins.
  With `?day=2024-03-03` it uses the price of that day around noon, and the exchange rate of that day from the central bank where there is one, which is handy for taxes.
- **What if I had bought?** `/market/what-if` says what an amount of any coin, bought on a day in the past, would be worth now, in
  any of those currencies at the exchange rate of each day, with a chart. Open to everyone, and each question has an address that can be shared.
- **Buying regularly:** `/market/buying-regularly` says what buying a coin for the same amount every week, every two weeks or every
  month would have made, for up to ten years and in any of those currencies, and whether buying all at once did better. Open to everyone
  with an address to share. Someone signed in can get reminders of such a plan from `/portfolio/plan`.
- **Profit calculator:** `/market/profit` says what buying a coin at one price and selling it at another would bring in, after the
  fees of both, and the price at which nothing is lost. It works in the browser, for everyone, and starts with today's price when
  opened from the page of a coin.
- **As large as Bitcoin?** `/market/as-large-as` says what one coin would cost if all of them together were worth as much as Bitcoin,
  or as any other coin on the list, and shows it for the eight largest. Open to everyone; `/market/as-large-as/bitcoin/solana` is
  Solana at the size of Bitcoin.
- **Network fees:** `/market/fees` says what sending a coin or a stablecoin costs right now on Ethereum and its networks, Bitcoin and
  Solana, the cheapest first. The networks are asked themselves, at most every two minutes and only while someone looks. One that
  doesn't answer keeps its last fee for an hour, and then says that it isn't known.
- **Stablecoin check:** `/market/stablecoins` says which dollar stablecoins among the thousand largest coins are at $1 right now, which
  have drifted away, and how low each went in seven days. CoinGecko says which coins those are, so nobody has to keep a list.
- **How far from their record?** `/market/records` has the hundred largest coins with the most each ever cost, when that was, how far
  below it they are and what they would have to rise to get back. The records come along with the prices, once an hour.
- **Market mood:** `/market/mood` is one number from 0 for fear to 100 for greed, with how it was over the last year. Four things count a quarter
  each: Bitcoin against its average of 90 days, how many of the 20 largest coins cost more than a month ago, how calm Bitcoin's month was, and
  how far it is below its high of a year. The page explains each. `lib/mood.ts` has the arithmetic, and it is worked out once an hour while someone looks.
- **Coins still to come:** `/market/coins-to-come` lists the 100 largest coins with how many of each aren't out yet, and what those would cost at today's
  price. The numbers arrive with the market list and are kept once an hour (`readSupplies` in `lib/market-data.ts`). A coin without a fixed limit
  is measured by the ones that exist but are locked.
- **Bitcoin month by month:** `/market/bitcoin-months` shows how much the price rose or fell in each month since May 2013, year by year, and how often
  each month of the calendar ended higher. Only the price on the first day of each month is kept (`lib/read-months.ts`), and past ones are asked for once.
- **Crypto loan calculator:** `/market/loan` says at which price a lender would sell the coins behind a loan, how far away that is, and what past-sized
  falls would do (`lib/loan.ts`). Nothing that is typed there leaves the browser.
- **Staking calculator:** `/market/staking` says what a coin could earn in a year, and what is left of that when its price falls. The rates come from
  DefiLlama once a day (`lib/read-staking.ts`): the 30-day average of large staking services, and the middle one where a coin has several. Someone can
  also type their own rate, and nothing they type is sent anywhere.
- **Bitcoin halving:** `/market/halving` counts down to the block from which half as many new bitcoins are made. The day is worked out from how fast
  blocks came since the last halving, so it moves a little. Below are the prices on the day of each earlier one, and one and two years later.
  `lib/halving.ts` has the arithmetic, and the newest block is read every ten minutes while someone looks.
- **How bumpy is a coin?** `/market/how-bumpy` has the best and worst day of any coin in the last year, its deepest fall, and how much
  it moves on a usual day next to Bitcoin. It goes by one price a day. `/market/how-bumpy/solana` is about Solana.
- **Crypto calendar:** `/market/calendar` has tax deadlines, Fed decisions, inflation reports and the next halving, with a file for someone's own calendar.
  The days are typed in by hand in `lib/calendar.ts` from the official calendars, and run until the end of 2027.
- **Is this a scam?** `/market/scam-check` has a list of signs to tick for a message, call or offer (`lib/scam-signs.ts`). One sure sign is enough for
  "stop", and two of the others for "this looks like a scam". What someone ticks never leaves the browser.
- **Practice with pretend money:** `/market/practice` gives anyone $10,000 of pretend money to buy and sell coins at real prices, next to what
  Bitcoin alone would have made (`lib/practice.ts`). It is only kept in their browser and never mixes with real coins.
- **Safety checklist:** `/market/safety-checklist` has thirteen steps against theft and loss (`lib/safety-steps.ts`). What someone ticks is only kept in
  their browser, as a list of who still has gaps is of use to nobody but a thief.
- **Check an address:** `/market/check-address` says which network a pasted address belongs to, whether it was mistyped, whether it is one of
  someone's own wallets, the contract of a token or one nobody has the key to, and compares two addresses letter by letter. It warns about
  one that only begins and ends like a known one. `lib/read-address.ts` does all of it in the browser, and the address is never sent.
  A private key or recovery phrase is taken out of the field.
- **Price box:** `/market/price-box` makes a small box with a coin's price that anyone can put on their
  own website: they choose up to five coins, a currency, a language and a look, and copy a line of code. The box is
  `/embed/bitcoin`, the only address that other websites may show inside a page. It has no scripts,
  cookies or session, a strict policy of its own in `lib/draw-price-box.ts`, and leads to the coin on
  Folioheron. Visits that come from it are counted as "Price box". Every other page keeps refusing to be
  shown inside another site.
- **Famous wallets:** what well-known owners hold, such as El Salvador, Tether and some exchanges, and
  their moves of $1 million or more. The list is `lib/famous-list.ts`, and only has wallets whose owner said
  that they are theirs, with a link to where. Folioheron looks at them with the alerts, about every 15 minutes, and a big
  move only counts when a second look says the same. Someone signed in can hear about moves from
  $1, $10 or $100 million, and finds them on the Alerts page. The latest moves of all of them together have a page too. They only count the coins Folioheron knows by itself, and never in anyone's own total.
- **Alerts:** a price going above or below a level, moving by a percentage in 24 hours, being a percentage above or below what someone paid
  for it on average, or being the highest or lowest in a year,
  for any token, held or not, a coin someone has that is meant to stay at $1 slipping below it,
  all of someone's coins together falling or rising by a percentage in a day, sending on Bitcoin or Ethereum
  costing no more than an amount (told twice a day at most), a new token
  arriving in a wallet, and coins leaving one, from $1 up. That warning says what was sent, and what
  came in its place if it was a trade. Help says what to do if it wasn't you. Another tells you two weeks before
  coins you bought have been kept long enough to pay less tax in the United States, Germany, Australia or Portugal. Each crossing sends one notification, and the alert is
  ready again once the price has moved back. Swipe a notification to the left to delete it, or
  press its cross.
  A switch on the Alerts page shows them as notifications on a phone or computer, also while Folioheron
  is closed. They go through the push service of whoever made the browser, written so that only that
  browser can read them. An iPhone or iPad wants Folioheron on its home screen first. A second switch adds
  a summary of the week on Monday mornings: what your coins are worth, and which moved most.
  Someone with an email address in Settings can have all of these by email too, up to ten a day. An email
  never says how much someone has, and each has a link that stops them.
- **Installing:** Settings and Help say how to put Folioheron on the home screen of a phone or among the
  programs of a computer, with a button where the browser allows one. It is the same site, so there
  is nothing to update. Without internet it says so. It keeps no old prices to show instead. On a
  phone, signing in there with a wallet's app needs WalletConnect (see `.env.example`).
- **Coins arriving:** when a synced wallet receives something while Folioheron is open, it says so on
  screen with the sound of a handful of coins, or a longer shower from $100 up, and a short
  vibration on phones that allow it. Sound, volume and vibration can be changed or turned off in
  Settings, for each device.
- **Wallets:** the one you sign in with and any address or ENS name you want to follow, up to
  twenty. One wallet can be in several portfolios.
- **NFTs:** pictures, tickets and other single things in your wallets on Ethereum and its networks,
  with their pictures and a link to OpenSea. Junk is left out, and they don't count in the total,
  as nobody can say what one is worth. This needs an Alchemy key.
- **Fees paid:** what your wallets on Ethereum and its networks, Bitcoin and Solana paid for their transactions, by month
  and by network, at what the coins were worth on the day. This needs an Alchemy key.
- **Sharing a page:** a button on coin and famous wallet pages opens a phone's own share menu, or a window with the
  link and ways to post it. Those are plain links: nothing of another site runs on Folioheron.
- **Previews of links:** a link to a coin that is posted elsewhere shows a picture with its price, its
  last week and the day it was drawn. `lib/coin-preview.tsx` draws it.
- **A picture to share:** how your coins did in percent, without amounts or addresses. Your browser
  draws it, and it is never sent to Folioheron.
- **A private link:** shows whoever has it how a portfolio, or all of them, is divided right now: whole
  percentages, never amounts, wallets or a name. It can say how much it gained too. The end of the link is random and
  comes after a `#`, so browsers don't send it to any website by themselves. Turning the link off, or making a new one,
  closes the old one for good. Putting back a backup closes all links, and joining two accounts those of the other one and the one for all portfolios.
- **Permissions:** under each wallet on Ethereum and its networks, which apps may still take coins
  out of it, how much that is, and whether one of them is a person and not an app, which is what a
  trick looks like. Canceling is done at Revoke.cash, as Folioheron never moves or changes anything.
  `/wallets/permissions` goes through all wallets, one after the other.
- **First visit:** a short tour of the real pages, offered once in the demo and once with a wallet
  of your own, and a Help page that explains wallets, the words Folioheron uses and how to stay safe in
  plain language. The tour can be taken again from there. People who came with an email address and
  have no wallet also get a short list of first steps on the portfolio page, which ticks itself off.
- **No wallet yet:** connecting without one shows where to get MetaMask. On a phone it also offers
  to open Folioheron inside the MetaMask app.
- **Demo mode:** visitors sign in with a demo wallet, made up in their browser, and get a private
  account with everything switched on for a week. Every page says how long is left. Whoever adds an
  email address before then keeps what they made as an account of their own, without the sample coins
  (`lib/keep-demo.ts`). Otherwise it is deleted. Its coins are made up. Everything else is what a real
  account gets: today's prices, every token, following real wallets, and coins that arrive
  or leave.
- **Signing in:** with a wallet, or with a code sent to an email address once `RESEND_API_KEY` and
  `EMAIL_FROM` are set. There are no passwords. A code works once, for ten minutes and five tries.
  In Settings someone can add the other one, or take one away as long as one is left.
- **Two accounts of one person:** whoever adds an email address or wallet that opens another account is
  asked whether to join the two. That takes proof of both: being signed in to one, and the code or
  signature of the other. Everything moves at once or not at all, what both have isn't counted twice,
  and the other account is gone afterwards. Joining can't be undone.
- **Newsletter:** people with an email address can ask for news, in a box that is empty at first or in
  Settings. The owner writes it on a page of their own, which shows how many people asked for it and
  never who. It goes out in parts, `NEWS_PER_DAY` a day (80 unless set, alerts by email included), and only once `NEWS_ADDRESS`
  has a postal address to put below it. Every email has a link that stops them, without signing in.
- **Crypto words:** `/guides/crypto-words` explains about thirty words in two or three sentences each. The texts are in `lib/crypto-words/`, one
  file for each language, and `lib/word-list.ts` says which labels on the coin and comparison pages lead to a word. The words
  Help explains to someone new are in `lib/help-words.ts`, and those with an `id` are in the list too.
- **Learn crypto in 10 minutes:** `/guides/learn-crypto` has six lessons for complete beginners with a question each (`lib/lessons.ts`). What someone answers stays on the page.
- **Could I live off my coins?** `/market/live-off-coins` says how long coins last when some are sold every month, also after a crash
  (`lib/live-off.ts`). Nothing that is typed leaves the browser.
- **Has my coin changed its name?** `/market/new-names` lists coins that were renamed or swapped for new ones, and what is left to do
  (`lib/new-names.ts`). Every line was checked with its source by hand, on the day the page shows, so go through it now and then.
- **What will my exchange charge me?** `/market/exchange-fees` shows what well-known exchanges keep of the same purchase
  (`lib/exchange-fees.ts`). Every fee was checked with its source by hand, on the day the page shows, so go through it now and then.
- **A Bitcoin fund or the coin itself?** `/market/bitcoin-funds` shows what funds at banks and brokers cost over the years
  (`lib/funds.ts`), checked by hand in the same way.
- **What is this transaction?** `/market/what-is-this-transaction` reads a pasted link to Etherscan, mempool.space, Solscan and the like, and says in plain words who sent what, what it cost, and whether it failed, waits, or only gave a permission. Only links are taken, because the number alone looks just like a private key. Nothing is saved.
- **Which wallet suits me?** `/market/which-wallet` asks four questions and suggests an exchange, an app, a hardware wallet or one without words, with the makers' official addresses. The answers stay in the browser.
- **Move my coins off an exchange** `/market/move-off-exchange` is a checklist from the exchange to a wallet of your own, with a small test first.
- **I sent coins to the wrong place** `/market/wrong-address` says for seven cases how likely it is to get them back, and whom to ask.
- **I was scammed, what now?** `/market/scammed` lists what to do first, by what happened, and the official places to report it in twelve countries and the EU (`lib/scammed.ts`, checked by hand).
- **What is my wallet asking me?** `/market/wallet-asks` explains nine messages of a wallet, such as Connect, Sign and Approve, and when to say no.
- **Is this free coin real?** `/market/free-coins` tells gifts from bait, by how the coin came to someone.
- **Could I sell all of it?** `/market/could-i-sell` compares an amount with what is traded in a day (`lib/sell-all.ts`). The amount stays in the browser. Signed in, it lists someone's own coins too.
- **Is this coin still alive?** `/market/still-alive` looks at trading, size, the fall from the record, website and code (`lib/still-alive.ts`).
- **Would my backup work?** `/market/test-my-backup` says how to test a recovery phrase, by kind of wallet. It has no field to type into. The makers' steps (`lib/backup-test.ts`) were checked by hand on the day the page shows.
- **Move coins to another network** `/market/change-network` gives the safe way for six cases, and how long the official way back to Ethereum takes (`lib/change-network.ts`, checked by hand).
- **My exchange is dropping my coin** `/market/coin-dropped` says what to do in five cases, from an announcement to an exchange that stopped paying out.
- **Is this crypto ATM a good deal?** `/market/crypto-atm` works out what a machine keeps (`lib/atm.ts`). What is typed stays in the browser.
- **Can I get my staked coins back?** `/market/unstake` lists how long ten coins stay locked (`lib/unstake.ts`, checked by hand).
- **Old coins:** whoever has a coin that was swapped for another, such as ENJ on Ethereum, sees a note on its page and under "What needs fixing?" (`lib/old-coins.ts`).
- **My phone or wallet was lost or stolen** `/market/lost-device` says what to do first in six cases (`lib/lost-device.ts`).
- **My payment is stuck** `/market/stuck-payment` explains why a payment hasn't arrived, and how to speed it up or cancel it.
- **I inherited crypto** `/market/inherited` helps to find it, claim it, move it safely, and prepare for a tax adviser (`lib/inherited.ts`, checked by hand).
- **Is this interest rate too good to be true?** `/market/too-good` turns a promise into a rate a year, next to what is usual and how three such offers ended (`lib/too-good.ts`, checked by hand).
- **Send money abroad** `/market/send-abroad` compares what arrives by crypto and by a regular transfer at the real exchange rate (`lib/send-abroad.ts`). What is typed stays in the browser.
- **Someone I met online wants me to invest** `/market/met-online` shows how this scam goes, and what to do at each step (`lib/met-online.ts`).
- **My exchange locked my account** `/market/account-locked` says why, what to send, and where to complain (`lib/account-locked.ts`, checked by hand).
- **I'm moving to another country** `/market/moving-abroad` says which countries tax coins on leaving, and what to sort out first (`lib/moving.ts`, checked by hand).
- **Give crypto to charity** `/market/give-to-charity` compares giving coins with selling them first, by US rules (`lib/charity.ts`, checked by hand). What is typed stays in the browser.
- **Is a crypto card worth it?** `/market/crypto-card` compares a year with a crypto card and with a normal one, with fees and taxes (`lib/crypto-card.ts`). What is typed stays in the browser.
- **Crypto in a divorce** `/market/divorce` says how coins are found, split and taxed in a divorce, and what to write down (`lib/divorce.ts`, checked by hand).
- **I get paid in crypto for my work** `/market/paid-in-crypto` shows what is left after tax when the price falls, and what an invoice needs (`lib/paid-in-crypto.ts`). What is typed stays in the browser.
- **Crypto in a retirement account** `/market/retirement` compares coins of one's own, a fund and coins in a US retirement account (`lib/retirement.ts`, checked by hand). What is typed stays in the browser.
- **Is my crypto insured?** `/market/is-it-insured` says what is and isn't covered at an exchange, in a wallet, by home insurance and at a broker (`lib/insured.ts`, checked by hand).
- **Secure my accounts** `/market/secure-my-accounts` asks four questions and says which account to secure first (`lib/secure-accounts.ts`). The answers stay in the browser.
- **Is this message really from my exchange?** `/market/real-message` tells real emails, texts and calls from fake ones, and says what to do after a click (`lib/real-message.ts`).
- **I got a letter from the tax office about crypto** `/market/tax-letter` explains the common letters in the US and the UK, and what to gather (`lib/tax-letter.ts`).
- **My exchange went bankrupt** `/market/exchange-bankrupt` says how to claim money, what came back elsewhere, and which scams follow (`lib/exchange-bankrupt.ts`).
- **Give crypto to a friend or family member** `/market/give-to-family` shows ways to do it, and the taxes in some countries (`lib/give-family.ts`).
- **Take crypto payments in my shop** `/market/take-crypto` compares the fees with those of cards (`lib/take-crypto.ts`). Nothing that is typed is sent.
- **Can I trust this exchange?** `/market/trust-exchange` has signs to tick, and says what is still to check (`lib/trust-exchange.ts`). What is ticked stays in the browser.
- **Someone in my family is being scammed** `/market/family-scam` says how to talk to them, and whom to bring in (`lib/family-scam.ts`).
- **Trading with borrowed money** `/market/borrowed-trading` works out how small a move of the price takes everything (`lib/borrowed-trading.ts`).
- **Which kind of order should I use?** `/market/order-types` explains each kind by what someone wants (`lib/order-types.ts`).
- **Buy a house or car with crypto** `/market/buy-with-crypto` works out how much to sell with the tax, and what the bank or seller wants to see (`lib/buy-with-crypto.ts`).
- **Is this website real?** `/market/check-website` compares a pasted link with the official addresses of well-known exchanges and
  wallets, and sees through lookalikes (`lib/check-website.ts`). It all happens in the browser, and the link is never opened. The
  addresses (`lib/official-sites.ts`) were checked by hand on the day the page shows, so go through them now and then.
- **Get paid in crypto:** `/market/get-paid` makes a payment request with a QR code that wallets understand (`lib/get-paid.ts`), in the
  browser too.
- **How much should I put in?** `/market/how-much` works out an amount someone could lose without being hurt by it
  (`lib/how-much.ts`). Nothing that is typed is kept or sent.
- **Crypto for your children:** `/portfolio/children` sets part of someone's coins aside for each child (`lib/children.ts`). It is only
  kept in the browser (`lib/use-children.ts`), so no name ever reaches the server.
- **Is it worth mining Bitcoin at home?** `/market/mining` takes what a machine earns today less its electricity
  (`lib/mining.ts`, `GET /api/market/mining`). The machines and their prices are a list to go through now and then too.
- **Bitcoin on this day** `/market/on-this-day` has the price on one date in every year since 2013, and what happened on it
  (`lib/on-this-day.ts`, `GET /api/market/on-this-day?day=03-12`).
- **Milestones** is an alert for when all coins together pass a round number for the first time (`lib/milestones.ts`).
- **Is money moving to smaller coins?** `/market/bitcoin-share` estimates Bitcoin's share among the largest coins over a year, from daily
  prices and how many of each coin there are now (`lib/bitcoin-share.ts`). It is worked out once an hour, as the mood is.
- **Every price of a coin:** a link under the chart of a coin downloads what it cost each day, up to ten years back (`lib/price-file.ts`).
- **A short crypto quiz:** `/guides/quiz` asks ten questions, one at a time, and explains each answer (`lib/quiz.ts`). Nothing someone answers is kept.
- **Short guides:** `/guides` explains Bitcoin, stablecoins, wallets, market cap, network fees, scams, taxes, staking, price charts and what happens to coins after a death in
  plain words, open to everyone. Nine more say how crypto is taxed in each country the tax report knows, such as
  `/guides/crypto-taxes-in-spain`. The texts are in `lib/guides/` and `lib/guides/taxes/`, one file for each language. When a tax rule
  changes, change it there and in the notes of `lib/tax-report.ts`, and the day it was checked in `app/guides/[id]/page.tsx`.
- **Search engines:** the front page, Market Watch, every coin on the list, famous wallets, guides, Help,
  Privacy and About can be found on Google and its like, listed in `/sitemap.xml`. Their content is already in
  what the server sends, so they also show sooner. Pages with someone's own things ask not to be listed.
- **Core value:** "We help you see your crypto clearly, so you can decide with confidence." The sentence and the
  three values behind it (clear, honest, safe) are in `lib/values.ts`, shown on the front page and on `/about`. Every
  page has to live up to them.
- **Privacy:** Folioheron never asks for a name or a phone number, and a page in plain
  words says what it does keep. Settings has a button that deletes an account with everything in it.
  Errors are logged without wallet addresses.
- **Languages:** English, Spanish, Brazilian Portuguese and French. Folioheron starts in the language of the browser, and Settings and the
  front page let people choose. Notifications come in the language of the device they go to. Every
  text in the code is English and goes through `tr("...")`; `lib/es.ts`, `lib/pt.ts` and `lib/fr.ts` have the
  others, and a test says which texts are missing there. Amounts are written the same way in all of
  them, as $1,234.50. Downloaded files stay in English, so that they can be read back
  in and handed to a US tax office.
- **Currency:** amounts in dollars, or in one of seventy other currencies at today's rate, for each
  device. What someone paid can be typed in that currency too. Folioheron counts in dollars, so it is
  turned into them at the rate of its day, and what was typed is kept next to it. An alert
  keeps the currency it was made in. Other notifications and downloads stay in dollars.
- **Hiding amounts:** an eye next to the total covers what someone has and what it is worth, on that
  device, also in charts and in the list of notifications. Prices and percentages stay.
- **Private notifications:** on a phone or computer, notifications don't say how much someone has,
  as a lock screen is there for everyone to read. A switch shows the amounts, for each device.
- **Text size:** three sizes for all of Folioheron, in Settings and on the Help page, for each device.
- **Light or dark:** next to the text size. Dark unless someone picks light, or what their device
  is set to.
- **Backup:** Settings gives you a file with everything you put in, and can put one back in place of
  what is there. Folioheron keeps no copy of it.
- **Visitors:** the owner sees how many visits there were and which pages were opened, by day. Only totals are kept:
  no cookie, address or code that would recognize someone. A visit is a page reached from another site or by typing the address.
  Well-known sites are counted by name, looked up in the visitor's own browser, and any other is "another website". Links
  from the share button end with `?via=` and where they were posted.
- **Feedback:** people in the demo can say what they think of it. It is kept without a name, an
  email or an IP address. Only the wallets in `OWNER_ADDRESS` can read it, from Settings.
- **Problems:** when Folioheron itself breaks, or a service it needs stays away for an hour, the owner
  gets a notification. A page for them lists what went wrong, without who it happened to, and says
  when the regular check last ran.

## How it works

```
MetaMask ── signs a one-time message ──▶ NextAuth session
                                              │
Next.js API routes ◀──────────────────────────┘
   ├─ balances   viem + Multicall3 on every network in lib/networks.ts (Alchemy finds the long tail, optional)
   ├─ prices     DefiLlama, looked up by contract address, no key
   ├─ search     Uniswap's token list, plus well-known coins of other networks, no key
   ├─ market     CoinGecko, fetched at most every five minutes for everyone together, no key needed
   ├─ rates      Frankfurter, for what a dollar was on each day in the tax report, no key
   ├─ safety     GoPlus, asked about a coin at most once a day for everyone together, no key
   ├─            Honeypot.is, for a second try when GoPlus says that a coin can't be sold, no key
   ├─ logos      in the app for known tokens, else the token list or Trust Wallet, by address
   ├─ events     Ably, which only hears that something changed and not what (optional)
   ├─ storage    PostgreSQL through Prisma
   └─ schedule   GET /api/cron/alerts, protected by a secret
```

A few choices worth knowing about:

- **Sign-in messages work once.** The nonce lives in the database and using it deletes it, so a
  captured signature can't be replayed, and it works across serverless instances. The message
  also has to name this site.
- **A copy of the database alone doesn't tell whose it is.** Addresses, names, notes and messages are
  locked with `DATA_KEY` before they are stored (AES-256-GCM, [`lib/lock.ts`](lib/lock.ts)). What rows
  are found by gives the same result each time, which does show that two people follow the same
  wallet. Coins and amounts stay readable, because the database calculates with them, and someone
  could still recognize a well-known wallet by what is in it. Without the key, nobody can sign in
  again, so keep a copy of it.
- **Every request is tried by a stranger.** A test finds all of them by itself, and calls each with
  someone else's ids and without signing in.
- **Following a wallet is not owning it.** Any address can be followed, so sign-in only ever
  matches the wallet that created the account.
- **A retired key stops working here too.** Ethereum plans to let an account swap its original key
  for a quantum-resistant one. The old key can still sign a login message, so Folioheron asks Ethereum
  how the account is controlled today, and lets the account's own contract decide when it has one
  (ERC-1271). That also lets contract wallets sign in.
- **Charts only show what was recorded.** Folioheron saves the value about once an hour while it is
  used, and offers a longer range once there is enough history to fill it. Each wallet has a chart
  of its own, with one point a day once they are a month old. A token's seven-day line comes from
  the price service, and is left out when the week isn't complete.
- **Pages are told, and hardly ask.** Alchemy calls Folioheron when something moves in a followed
  wallet, and Folioheron tells the open pages through Ably that something changed, never what. Messages
  from Alchemy are signed and count once, and what a wallet holds is still read from the network. A
  browser's pass lasts an hour and can only listen to its own account. Both are optional: without
  them a page in use asks once a minute, and one that was left open every ten minutes. Only prices
  are always asked for, by pages someone is looking at.
- **One look covers every wallet.** The server reads all synced wallets in one request to Ethereum,
  at most every 20 seconds per account, and only syncs a wallet whose balance changed. Several open
  tabs play one sound.
- **The coin sounds are real coins.** Both start from public domain (CC0) recordings, and
  [docs/coin-sounds.md](docs/coin-sounds.md) names them. `BIG_ARRIVAL_USD` in
  `lib/coin-size.ts` sets when the longer one plays, by the total that arrived together.
  Browsers allow sound and vibration only after a first tap or click, and iPhones don't let web
  pages vibrate.
- **Every color is in one file.** Change `lib/theme.ts`, which has a light and a dark set, and the
  pages, charts and token marks follow.
- **Up and down never rely on color.** Every change has a sign and an arrow too, text colors are
  tested for contrast, and the fonts and icons are served from the app.
- **Everyone can use it.** A test looks at every page and window with axe, the usual checker for
  screen readers, and walks through the pages with the Tab key to see that nothing stays hidden.
- **Token logos go by contract address,** never by symbol, so a look-alike doesn't get the real one's
  logo. Known tokens come with theirs in `public/tokens`. The server fetches any other, so no
  outside service learns what a visitor holds, and a token without a logo gets a plain shape.
- **Signing in doesn't sync anything.** A new account starts with an empty portfolio and asks
  whether to fill it from the wallet or by hand.
- **A wallet counts once.** It is stored and read once however many portfolios it is in, so the
  total for all of them doesn't count it twice.
- **One market for everyone.** The server fetches the market page's list once, keeps it in the
  database and hands it to every visitor. If CoinGecko doesn't answer, the last list stays, with
  its age. The scheduled check refreshes it too, so visitors rarely wait for it. `COINGECKO_API_KEY`
  raises CoinGecko's limits. The demo shows the real market too.
- **Alerts are about a token, not a holding.** One can watch a token nobody here owns, and it stays
  when the portfolio or wallet that held the token goes.
- **A coin's page warns of scams.** GoPlus looks at the coin's contract, for example whether people
  can sell it again. It gets that wrong for some good coins, such as SAND, so Folioheron only believes it when
  Honeypot.is couldn't sell the coin either. That goes for every coin alike. Folioheron puts that in plain words, and never calls a coin safe: only that nothing
  was found, or that nobody checked. Powers the makers of well-known coins openly have, such as
  freezing stolen USDC, aren't held against them. The list of coins marks the ones that look like
  scams, and adding one by hand comes with the same warning.
- **Look-alike tokens are called out.** Searching by name only finds tokens on the checked list.
  Pasting an address finds any token, and says when it borrows the name of a known one.
- **An outage never looks like an empty wallet.** If a network or one token's contract doesn't
  answer, the last balances stay. If prices are down, the last prices stay.
- **An alert about the total goes by prices.** It compares what someone has now at today's prices
  and at yesterday's, so buying more or sending some away doesn't set it off.
- **Alerts are claimed before they are sent,** so two overlapping checks send one notification.
- **Only Folioheron's own scripts run on a page.** A fresh script nonce per visit keeps an injected
  script from asking a visitor's wallet for something Folioheron never would.
- **A coin is the same coin on every network.** 1 ETH on Base and 1 ETH on Ethereum share a price, a
  cost and their alerts. [`lib/networks.ts`](lib/networks.ts) lists which token is which. Alchemy
  tells about moves on the first five. The webhook for Ethereum is made by hand; Folioheron makes the
  others itself, and asks Alchemy for their signing keys instead of keeping them. Its free plan has
  five, so BNB Chain and Avalanche go without: open pages look every minute for who has coins there,
  and the scheduled check does for everyone. Polygon runs on POL, BNB Chain on BNB and Avalanche on
  AVAX, so every network says which coin is its own. Binance's copies of coins count as the coin, and
  have 18 decimals there, whatever the coin has elsewhere.
- **Bitcoin and Solana wallets are only looked at.** [`lib/coin-wallets.ts`](lib/coin-wallets.ts)
  reads one Bitcoin address, or a whole wallet by its public key, and SOL together with what is
  staked. Solana's tokens count when CoinGecko knows them. Nobody tells Folioheron when something moves
  there, so open pages keep looking. [`lib/coin-history.ts`](lib/coin-history.ts) reads their past:
  swaps on Solana, without counting fees, staking or dust, and on Bitcoin only what came in, as
  nothing there says what was paid. It goes back 500 transactions of a Bitcoin address and about 500
  on Solana. Staking rewards on Solana
  aren't in any transaction. [`lib/stake-rewards.ts`](lib/stake-rewards.ts) works them out from how
  staked accounts grew, about once a month and up to two years back. Accounts that were emptied and
  closed since are not found.
- **A whole Bitcoin wallet is one key.** [`lib/bitcoin-keys.ts`](lib/bitcoin-keys.ts) works out its
  addresses here, so that the services in [`lib/bitcoin-network.ts`](lib/bitcoin-network.ts) are only
  ever asked about single ones. It says what the key shows before it is added, and private keys and
  recovery phrases are stopped in the browser.
- **NFTs are looked up, never kept.** Alchemy marks the junk, and [`lib/nfts.ts`](lib/nfts.ts) drops
  names that try to lead people to a website as well. Pictures come through the server, only from
  Alchemy's own copies, so that nobody who sends an NFT learns who looked at it.
- **Permissions are looked up, never kept.** [`lib/permissions.ts`](lib/permissions.ts) opens the
  calls a wallet made to coins and collections to see who was given what, and then asks each
  contract what still stands. A permission given by only signing a message isn't such a call. Those
  are found for well-known apps and the coins that are there, and the page says some can be missing.
- **Spam tokens are left out:** a token nobody prices only shows up if it is on the known list in
  [`lib/tokens.ts`](lib/tokens.ts).

- **Lent out is still yours.** What Aave or Compound give for coins that are lent out counts as those
  coins, in another place. What is owed to Aave is taken off the total.
  [`lib/earning.ts`](lib/earning.ts) lists the tokens that stand for either, and for staked coins.
  Loans and collateral on Compound aren't seen.

## Run it

You need Node 22.20 or newer (or 24.5 or newer) and a PostgreSQL database. With Docker, this starts one that matches the settings
in `.env.example`:

```bash
docker run -d --name nexus-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nexus -p 5432:5432 postgres:16
```

Then, in the project folder:

```bash
npm install
cp .env.example .env.local
sed -i "s/^NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=\"$(openssl rand -hex 32)\"/" .env.local
npm run db:migrate
npm run dev
```

On a Mac, write `sed -i ''` instead of `sed -i`.

Open http://localhost:3000. Every setting is explained in [`.env.example`](.env.example).

If your database was made with `prisma db push` before migrations existed, run
`npx prisma migrate resolve --applied 0_init` once before `npm run db:migrate`.

## Test it

```bash
npm run typecheck && npm run lint
TEST_DATABASE_URL=postgresql://... npm test   # empties that database, so use a spare one
npm run build && npm run test:e2e             # needs `npx playwright install chromium` once
```

The tests run the real code against a small stand-in for Ethereum and the price service
([`tests/support/fake-ethereum.mjs`](tests/support/fake-ethereum.mjs)), so they need no internet
and no real wallet. CI runs all of them on every push.

`npm run lint` uses ESLint 10 with Next's, React's and TypeScript's rules. The `overrides` in
`package.json` pick patched releases of three packages that Prisma and WalletConnect still pin to
older ones. They can go once `npm audit` stays clean without them.

## Deploy it

It runs anywhere Next.js does. On Vercel:

1. Import the repository and add a PostgreSQL database.
2. Set `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` and `CRON_SECRET`, and
   `NEXT_PUBLIC_DEMO_MODE=true` if you want the demo. Set `OWNER_ADDRESS` to your wallet's address
   to read the feedback people leave there.
3. Run `npm run db:migrate` against that database, then deploy.

To move to another address later, put it in `NEXTAUTH_URL` and the one from before in `OLD_URL`. The
old pages then lead to the new ones, and Alchemy and a scheduler can keep calling the old address.

`vercel.json` checks alerts once a day, which is all Vercel's free plan allows. To check every
15 minutes instead, let a scheduler such as [cron-job.org](https://cron-job.org) call
`/api/cron/alerts` with the header `Authorization: Bearer <SCHEDULER_SECRET>`, after setting
`SCHEDULER_SECRET` on Vercel. A run that takes longer than 20 seconds answers 202 and finishes by
itself. GitHub can do it too, with the two values described in
[`check-alerts.yml`](.github/workflows/check-alerts.yml), but it often runs hours late.

Write the encryption into `DATABASE_URL` (`?sslmode=verify-full`). Folioheron won't connect to a
database on another machine without `sslmode`, because the driver would quietly skip encryption.

The running site can have a login of its own, `APP_DATABASE_URL`, that can only read and write rows,
while `DATABASE_URL` is for changing tables. [`scripts/limited-login.sql`](scripts/limited-login.sql)
makes one.

## Encryption and quantum computers

Traffic recorded today could be decrypted by a future quantum computer, unless both ends agreed on
a key with a post-quantum method. The supported Node versions offer one (X25519MLKEM768) on every
connection Folioheron opens. Whether it is used depends on the other end, and this shows which services
accept it:

```bash
npm run check:tls
```

Signing in is different. It relies on the signatures of today's Ethereum accounts, which a large
quantum computer could forge, and only Ethereum and the wallets can change that. A forged sign-in
would open someone's portfolios and followed wallets. It could not move funds through
Folioheron, because Folioheron never asks a wallet for a transaction.

## Not in it yet

- Reading wallets on networks other than Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain, Avalanche, Bitcoin and Solana.
- Enjin's own blockchain. Its wallets use different addresses, so they can't be looked up from a
  MetaMask sign-in. An early client is in [`lib/enjin.ts`](lib/enjin.ts), not connected to
  anything.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS, Prisma 7, PostgreSQL, NextAuth, viem, TanStack Query,
Recharts, Vitest and Playwright.
