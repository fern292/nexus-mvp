import type { Metadata } from "next";
import Link from "next/link";
import { PlainList, PlainSection } from "@/components/PlainSection";
import { linkClass, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

/** Has to stay true: whoever changes what is stored or sent changes this page as well. */
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader title="Privacy" subtitle="What Nexus knows about you, in plain words" />

      <PlainSection id="never" icon="lock" title="What Nexus never asks for">
        <PlainList
          items={[
            "Your name, email address, phone number or home address.",
            "A password, or the secret recovery phrase of your wallet.",
            "Permission to move or spend your coins.",
          ]}
        />
      </PlainSection>

      <PlainSection id="keeps" icon="wallet" title="What it keeps, so that it can work">
        <PlainList
          items={[
            "The address of the wallet you sign in with. It's how Nexus knows you when you come back.",
            "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins and the mix you want.",
            "What your coins were worth over time, for the charts, and the messages Nexus sent you.",
            "If you switch on notifications: the address your browser gives for them.",
            "If you switch on the weekly summary: your time zone, so that it comes in the morning.",
          ]}
        />
        <p className="mt-4 text-soft">
          A wallet address isn&apos;t a name, but anyone can look up what is in it. Someone who
          knows that an address is yours can do that without Nexus too.
        </p>
      </PlainSection>

      <PlainSection id="demo" icon="talk" title="In the demo">
        <p className="text-soft">
          The demo uses a pretend wallet, and everything in it is deleted after about a day.
          Feedback you send is kept without your name.
        </p>
      </PlainSection>

      <PlainSection id="others" icon="home" title="Who else is involved">
        <PlainList
          items={[
            "There are no ads and no trackers. Nexus doesn't sell or share what you keep in it. The cookies are only for signing in, and for the text size you chose.",
            "Vercel runs the website, and Neon its database. Like any website host, Vercel sees the internet address of visitors and notes it in its logs for a short time. Nexus itself only keeps a scrambled code of it for a few minutes, to stop abuse.",
            "To read what is in a wallet, Nexus asks services that read the Ethereum, Base and Arbitrum networks, such as Alchemy, about its address. They aren't told whose it is.",
            "Prices are looked up by coin, without your wallet or how much you have.",
            "When you're signed in with your own wallet, your browser may stay connected to Ably. It only says that something changed, not what.",
            "Notifications on your device travel through the maker of your browser, such as Google or Apple, written so that only your browser can read them.",
          ]}
        />
      </PlainSection>

      <PlainSection id="delete" icon="exit" title="Delete everything">
        <p className="text-soft">
          Sign in, open{" "}
          <Link href="/settings#your-data" className={linkClass}>
            Settings
          </Link>{" "}
          and press “Delete my account and all data”. It happens right away and can&apos;t be
          undone. A safety copy of the database can still hold it for a short time after that. Your
          wallet and your coins aren&apos;t touched.
        </p>
      </PlainSection>
    </div>
  );
}
