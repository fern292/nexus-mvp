import type { GuideTexts } from "@/lib/guides";

export const en: GuideTexts = {
  "what-is-bitcoin": {
    title: "What is Bitcoin?",
    short:
      "Bitcoin is digital money that no bank or government runs. Anyone can send it to anyone, anywhere, over the internet.",
    parts: [
      [
        "How it works",
        "Thousands of computers around the world keep the same list of who sent how much to which address. About every ten minutes a new page is added to that list. Because everyone has a copy, nobody can quietly change it.",
        "Bitcoin started in 2009. Its inventor used the name Satoshi Nakamoto, and nobody knows for sure who that is.",
      ],
      [
        "Why it has a price",
        "There will never be more than 21 million bitcoins. The price is simply what buyers and sellers agree on at that moment, so it can rise or fall a lot, sometimes within a day.",
      ],
      [
        "Do you have to buy a whole one?",
        "No. A bitcoin can be split into 100 million parts, called satoshis. You can own a few dollars' worth.",
      ],
      [
        "Good to know",
        "A payment can't be taken back once it is confirmed. Check the address before you send, and only put in money you can afford to lose.",
      ],
    ],
  },
  "what-is-a-stablecoin": {
    title: "What is a stablecoin?",
    short:
      "A stablecoin is a crypto coin made to always be worth the same, usually one US dollar. The largest are USDT and USDC.",
    parts: [
      [
        "What people use them for",
        "Most coins go up and down all day. A stablecoin lets people keep dollars in a crypto wallet, send them abroad within minutes, or wait between buying and selling other coins.",
      ],
      [
        "How they stay at a dollar",
        "The company behind most of them says that it keeps a dollar, or something just as safe, for every coin. Large customers can hand in a coin and get a dollar back, and that holds the price in place.",
        "Others use different coins as security, or only a set of rules. Those based on rules alone are the riskiest.",
      ],
      [
        "Can they lose their value?",
        "Yes. In May 2022 a coin called TerraUSD fell from a dollar to about ten cents within a week. In March 2023 USDC dropped below 90 cents for a short time, because some of its money was in a bank that failed. It recovered within days.",
        "A stablecoin isn't a bank account. It usually pays no interest by itself, and no government promises you your money back.",
      ],
      [
        "How to keep an eye on one",
        "Set an alert in Folioheron for when its price falls below $0.99. You get a message if it happens.",
      ],
    ],
  },
  "what-is-a-crypto-wallet": {
    title: "What is a crypto wallet?",
    short:
      "A crypto wallet is an app or a small device that holds the key to your coins. The coins themselves are on the network, not inside the wallet.",
    parts: [
      [
        "Address and key",
        "A wallet has an address, which is like an account number. You can give it to anyone who wants to send you coins.",
        "It also has a secret key, usually written as 12 or 24 words. Those words are called the recovery phrase. Whoever has them can take everything, so never share them.",
      ],
      [
        "Which kinds there are",
        "An app such as MetaMask is free and quick to start with. A hardware wallet is a small device that keeps the key off the internet, which is safer for larger amounts.",
        "Coins you leave on an exchange such as Coinbase or Binance are different: the exchange holds the key, and you trust it to give you your coins when you ask.",
      ],
      [
        "If you lose your phone",
        "With the recovery phrase you can open the same wallet on another device. Without it, nobody can help you, not even the maker of the wallet. Write the words on paper and keep them somewhere safe.",
      ],
      [
        "What others can see",
        "Anyone who knows your address can look up what is in it. That is how Folioheron can show your coins without ever being able to move them.",
      ],
    ],
  },
  "what-is-market-cap": {
    title: "What is market cap?",
    short:
      "Market cap is what all coins of one kind are worth together: the price of one coin, times how many there are.",
    parts: [
      [
        "An example",
        "If a coin costs $2 and there are 10 million of them, its market cap is $20 million.",
      ],
      [
        "Why the price alone says little",
        "A coin for a tenth of a cent isn't cheap when there are hundreds of billions of them. For it to reach a dollar, all of them together would have to be worth hundreds of billions of dollars. Market cap shows that at a glance.",
      ],
      [
        "Large and small",
        "Coins with a large market cap usually move less wildly. A small one can double in a day, and lose nearly everything just as fast.",
      ],
      [
        "What it doesn't tell you",
        "It isn't the money that was put in, and not everyone could sell at that price. Also look at the volume, which is how much was traded in a day. With little volume, it can be hard to sell.",
      ],
    ],
  },
  "what-are-network-fees": {
    title: "What are network fees?",
    short:
      "A network fee is what you pay the computers that run a network for handling your transaction. It is often called gas.",
    parts: [
      [
        "Who gets it",
        "Not your wallet, and not Folioheron. It goes to those who keep the network running, and on some networks part of it is destroyed.",
      ],
      [
        "Why it changes",
        "There is only so much room for transactions at a time. When many people want to send something, they offer more to go first, and fees rise. On most networks the fee doesn't depend on how much you send.",
      ],
      [
        "How to pay less",
        "Wait for a quieter time, such as the weekend. Or use a cheaper network, such as Base, Arbitrum or Solana, where a transaction often costs a few cents or less.",
        "Always check that the person or exchange you send to accepts that same network. Coins sent over the wrong one can be lost.",
      ],
      [
        "Keep a little of the right coin",
        "Each network wants its fee in its own coin: ETH on Ethereum and Base, SOL on Solana. Without any, you can't send your other coins either.",
      ],
    ],
  },
  "how-to-spot-a-crypto-scam": {
    title: "How to spot a crypto scam",
    short:
      "Most crypto scams use the same few tricks. If someone hurries you, promises a sure profit or asks for your recovery phrase, stop.",
    parts: [
      [
        "Nobody real ever asks for these",
        "Your recovery phrase or secret key. No company, wallet maker or helper needs it, and Folioheron will never ask for it.",
      ],
      [
        "Common tricks",
        "Someone famous seems to promise to send back double what you send. The video or account is fake.",
        "A new friend or love online shows you how they earn with crypto, on a site you don't know. The profits on the screen aren't real, and you can't take your money out.",
        "Coins you never bought show up in your wallet, with the address of a site to collect a prize. Leave them alone.",
        "A caller says your account is in danger and that you must move your coins to a safe wallet. Hang up.",
      ],
      [
        "Before you buy an unknown coin",
        "Look it up by its contract address and not by its name, as anyone can copy a name. On the page of a coin, Folioheron says when it finds warning signs, such as a coin that can be bought but not sold.",
      ],
      [
        "If it happened to you",
        "Move what is left to a new wallet with a new recovery phrase. Report it to the police and to your exchange. Don't pay anyone who says they can get your coins back: that is usually the next scam.",
      ],
    ],
  },
  "how-crypto-taxes-work": {
    title: "How do crypto taxes work?",
    short:
      "In most countries you owe tax when you sell a coin for more than it cost you. Just holding it usually isn't taxed.",
    parts: [
      [
        "What usually counts",
        "Selling a coin for money. In many countries, trading one coin for another or paying with it counts too, even though no money reached your bank.",
        "Moving coins between two wallets of your own usually doesn't count. The network fee you pay for it can.",
      ],
      [
        "How a gain is worked out",
        "It is what you got, less what those coins cost you, fees included. Say you bought for $400 and sold for $1,000: your gain is $600. If you sold for less than you paid, that is a loss, and in many countries it lowers the tax on your gains.",
      ],
      [
        "When you bought more than once",
        "Then there has to be a rule for which coins you sold. In the United States that is often the ones you bought first, and coins kept for more than a year are usually taxed less. Other places, such as the United Kingdom, work with an average cost.",
      ],
      [
        "Coins you got for free",
        "Rewards from staking, and some gifts of new coins, often count as income on the day you get them, at what they are worth that day.",
      ],
      [
        "Keep a record from the start",
        "Write down the day, the amount and the price of everything you buy and sell. Folioheron can keep that list, work out your gains by year and give you a file for whoever does your taxes.",
        "Rules differ by country and change often. Ask your tax office or an adviser what counts for you.",
      ],
    ],
  },
  "what-is-staking": {
    title: "What is staking?",
    short:
      "Staking means locking up coins to help run their network. In return you get new coins, a bit like interest, but it isn't without risk.",
    parts: [
      [
        "How it works",
        "Networks such as Ethereum and Solana need people who check each transaction. Whoever wants to do that puts up coins as security. Those who do it well earn new coins, and those who cheat can lose some of theirs.",
        "You don't have to run a computer yourself. You can let someone else do the checking with your coins behind them, and they keep a small part of what you earn.",
      ],
      [
        "What it brings",
        "A few percent a year on most large networks. The rate changes all the time, and you are paid in the coin itself. If its price falls by a third, a few percent more coins won't make up for that.",
      ],
      [
        "What can go wrong",
        "Often you can't get your coins back at once. It can take days, or even weeks, and the price can fall while you wait.",
        "If you stake through a company or an app, you also trust that it won't fail or be hacked.",
      ],
      [
        "A promise to be wary of",
        "Nobody can guarantee a high return. A site that offers 1% a day for staking is almost certainly a scam.",
      ],
      [
        "Seeing it in Folioheron",
        "Folioheron counts staked SOL in a wallet you follow, and can write down what it earns each month. Rewards may be taxed, so that record is worth having.",
      ],
    ],
  },
  "how-to-read-a-price-chart": {
    title: "How to read a price chart",
    short:
      "A price chart shows what a coin cost over time: the past on the left, now on the right. The higher the line, the higher the price.",
    parts: [
      [
        "Start with the time",
        "First look at how much time the chart shows. The same coin can be down today, up this month and down this year. Switch between a day, a month and a year before you decide what you see.",
      ],
      [
        "Look at the numbers on the side",
        "A chart is often stretched to fill the space. A line that shoots from bottom to top may be a rise of 1%, or of 100%. Only the numbers tell you which.",
      ],
      [
        "Percentages can fool you",
        "After a fall of 50%, a coin has to rise by 100% to be back where it was. $100 becomes $50, and $50 has to double.",
      ],
      [
        "What it can't tell you",
        "A chart shows what happened, and not what comes next. People see patterns in lines that were drawn by chance, and nobody can reliably say from a chart where the price goes.",
      ],
      [
        "Better than watching all day",
        "Set an alert in Folioheron for the price that matters to you. Then you hear about it when it gets there, and can leave the chart alone.",
      ],
    ],
  },
  "what-happens-to-my-coins-if-i-die": {
    title: "What happens to my coins if I die?",
    short:
      "Your coins belong to your heirs, but nobody can get at them without the key. Write down now what you have and how to reach it.",
    parts: [
      [
        "Why crypto is different",
        "When someone dies, their family can go to the bank with the right papers. With a wallet of your own there is no bank to go to. Whoever doesn't have the recovery phrase can't move the coins, whatever a will or a court says.",
        "So there are two things to take care of: that your family knows about your coins, and that they can get to them.",
      ],
      [
        "Coins at an exchange",
        "An exchange keeps the coins for you, so your family can ask for them. Most want to see a death certificate and papers that say who inherits. It can take weeks or months, but it works, as long as your family knows which exchange it is.",
        "Some exchanges let you name someone who should get your account. Look in its settings, or ask its support.",
      ],
      [
        "Coins in your own wallet",
        "Your family needs the recovery phrase or the device with its PIN. Write the phrase on paper or have it stamped in metal, and keep it somewhere safe, such as a safe at home or at a bank.",
        "Don't write the phrase in your will. In many places a will can be read by others after a death. Only write where it is.",
      ],
      [
        "What to write down",
        "List each exchange and wallet, what is in it, and where the phrase or the device is kept. Never put the phrase itself on that list. Add someone you trust who knows about crypto and can help.",
        "Folioheron makes such a sheet for you to print, with the coins you have and room for the rest.",
      ],
      [
        "Make it official",
        "A will says who should get what, and a lawyer or notary can tell you what is valid where you live. Tell them that you have crypto. Your heirs may have to pay tax on it.",
        "Look at your notes once a year. A list with an old wallet on it helps nobody.",
      ],
      [
        "For those left behind",
        "There is no hurry: the coins don't go away. Be careful with people who offer to get them back for a fee, as this is a well-known scam. Never tell anyone the recovery phrase, and move the coins to a wallet of your own first.",
      ],
    ],
  },
};
