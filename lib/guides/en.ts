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
};
