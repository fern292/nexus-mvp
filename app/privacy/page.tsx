import { getTr, publicPage } from "@/lib/language-server";
import Link from "next/link";
import { PlainList, PlainSection } from "@/components/PlainSection";
import { linkClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";

export const generateMetadata = publicPage({
  path: "/privacy",
  title: "Privacy",
  description:
    "What Folioheron keeps about you, what it never asks for, and how to delete all of it yourself.",
});

/** Has to stay true: whoever changes what is stored or sent changes this page as well. */
export default async function PrivacyPage() {
  const tr = await getTr();
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader
        title={tr("Privacy")}
        subtitle={tr("What Folioheron knows about you, in plain words")}
      />
      <PlainSection id="never" icon="lock" title={tr("What Folioheron never asks for")}>
        <PlainList
          items={[
            tr("Your name, phone number or home address."),
            tr("A password, or the secret recovery phrase of your wallet."),
            tr("Permission to move or spend your coins."),
          ]}
        />
      </PlainSection>
      <PlainSection id="keeps" icon="wallet" title={tr("What it keeps, so that it can work")}>
        <PlainList
          items={[
            tr(
              "What you sign in with: the address of your wallet, or your email address. It's how Folioheron knows you when you come back."
            ),
            tr(
              "If you ask for a code by email: that address and a scrambled form of the code, for a few minutes."
            ),
            tr(
              "If you ask for news from Folioheron: since when, and which emails you got. A link in each of them stops it, and so does Settings."
            ),
            tr(
              "If you switch on alerts by email: the language to write them in. A link in each of them stops it."
            ),
            tr(
              "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins, famous wallets you follow, notes about coins and when to remind you of them, reminders to buy, your selling plan, loans to watch, where your coins are kept, your goal and the mix you want."
            ),
            tr(
              "What your coins were worth over time, for the charts, and the messages Folioheron sent you."
            ),
            tr(
              "If you switch on notifications: the address your browser gives for them, the language to write them in, and whether they may show amounts."
            ),
            tr(
              "If you share a portfolio by private link: that link. Whoever has it sees which coins are in the portfolio and their share in percent, and how much it gained if you allow that. Never amounts, wallets or who you are. Turning the link off deletes it."
            ),
            tr(
              "If you switch on writing down staking rewards: what your staked SOL earned each month."
            ),
            tr(
              "If you switch on writing down swaps: which coins you traded in that wallet, when, and what they were worth."
            ),
            tr(
              "If you switch on the weekly summary: your time zone, so that it comes in the morning."
            ),
          ]}
        />
        <p className="mt-4 text-soft">
          {tr(
            "Wallet and email addresses, the names you give things, notes and messages are locked before they are stored, with a key that isn't in the database. Someone with a copy of the database alone can't read them. Which coins, how many and what you paid aren't locked, as Folioheron calculates with them."
          )}
        </p>
        <p className="mt-4 text-soft">
          {tr(
            "A wallet address isn't a name, but anyone can look up what is in it. Someone who knows that an address is yours can do that without Folioheron too."
          )}
        </p>
      </PlainSection>
      <PlainSection id="demo" icon="talk" title={tr("In the demo")}>
        <p className="text-soft">
          {tr(
            "The demo uses a pretend wallet, and everything in it is deleted after a week. If you add your email address before then, it becomes your own account and the pretend coins go. Feedback you send is kept without your name."
          )}
        </p>
      </PlainSection>
      <PlainSection id="others" icon="home" title={tr("Who else is involved")}>
        <PlainList
          items={[
            tr(
              "There are no ads and no trackers. Folioheron doesn't sell or share what you keep in it. The cookies are only for signing in, and for the text size and language you chose."
            ),
            tr(
              "Folioheron counts how often each page is opened and how many visits come from well-known websites such as Google, and nothing about who it was. No cookie or number is used to recognize you, and for a coin in your portfolio it doesn't count which one it was."
            ),
            tr(
              "Vercel runs the website, and Neon its database. Like any website host, Vercel sees the internet address of visitors and notes it in its logs for a short time. Folioheron itself only keeps a scrambled code of it for a few minutes, to stop abuse."
            ),
            tr(
              "If you use your email address, Resend delivers what goes there: codes, and the news and alerts you asked for. It sees your address and that message. Alerts name the coin, but never how much you have. Your address is used for nothing else."
            ),
            tr(
              "To read what is in a wallet, Folioheron asks services that read the Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche networks, such as Alchemy, about its address. They aren't told whose it is."
            ),
            tr(
              "For a Bitcoin address it asks mempool.space or Blockstream, and for a Solana address Alchemy or Solana's public service."
            ),
            tr(
              "If you add a whole Bitcoin wallet, Folioheron keeps its public key until you remove it. That key can't spend anything, but it shows everything the wallet does. Those services are asked about its addresses one by one, and never get the key."
            ),
            tr(
              "Prices, and signs that a coin could be a scam, are looked up by coin, without your wallet or how much you have. Exchange rates are looked up by currency, without the days you bought or sold on."
            ),
            tr(
              "When you're signed in with your own wallet, your browser may stay connected to Ably. It only says that something changed, not what."
            ),
            tr(
              "Notifications on your device travel through the maker of your browser, such as Google or Apple, written so that only your browser can read them."
            ),
          ]}
        />
      </PlainSection>
      <PlainSection id="delete" icon="exit" title={tr("Delete everything")}>
        <p className="text-soft">
          {tr.rich(
            "Sign in, open <0>Settings</0> and press “Delete my account and all data”. It happens right away and can't be undone. A safety copy of the database can still hold it for a short time after that. Your wallet and your coins aren't touched.",
            (s) => (
              <Link href="/settings#your-data" className={linkClass}>
                {s}
              </Link>
            )
          )}
        </p>
      </PlainSection>
    </div>
  );
}
