# Nexus

Nexus shows what your Ethereum wallets are worth and tells you when a token's price moves.
Sign in with MetaMask, see your tokens with live prices, and get alerts in the app, by email or
in Discord. It only reads balances: it never asks to move funds.

![The dashboard, with sample data](docs/screenshots/desktop-dashboard.png)

| Portfolio                                                 | Alerts                                              |
| --------------------------------------------------------- | --------------------------------------------------- |
| ![Portfolio page](docs/screenshots/desktop-portfolio.png) | ![Alerts page](docs/screenshots/desktop-alerts.png) |

<details>
<summary>More: landing page, wallets, and on a phone</summary>

![Landing page](docs/screenshots/desktop-landing.png)

![Wallets page](docs/screenshots/desktop-wallets.png)

<img src="docs/screenshots/phone-home.png" alt="Home on a phone" width="300">
<img src="docs/screenshots/phone-alerts.png" alt="Alerts on a phone" width="300">

</details>

The screenshots show demo mode, which uses sample data.

## What it does

- **Portfolio:** ETH and ERC-20 tokens across up to ten wallets, with price, 24-hour change,
  value and share of the total. Search it, sort it, or look at one wallet.
- **Dashboard:** total value over 30 days, how it splits by token and by wallet, and what
  changed recently.
- **Alerts:** a price going above or below a level, a 24-hour drop, or a new token arriving. Each
  crossing sends one notification, and the alert is ready again once the price has moved back.
- **Wallets:** the one you sign in with, plus any address or ENS name you want to follow.
- **Demo mode:** visitors get a private account with sample data and no wallet needed. It is
  deleted after a day.

## How it works

```
MetaMask ── signs a one-time message ──▶ NextAuth session
                                              │
Next.js API routes ◀──────────────────────────┘
   ├─ balances   viem + Multicall3 on Ethereum mainnet (Alchemy finds the long tail, optional)
   ├─ prices     DefiLlama, looked up by contract address, no key
   ├─ storage    PostgreSQL through Prisma
   └─ schedule   GET /api/cron/alerts, protected by a secret
```

A few choices worth knowing about:

- **Sign-in messages work once.** The nonce lives in the database and using it deletes it, so a
  captured signature can't be replayed, and it works across serverless instances. The message
  also has to name this site.
- **Following a wallet is not owning it.** Any address can be followed, so sign-in only ever
  matches the wallet that created the account.
- **A retired key stops working here too.** Ethereum plans to let an account swap its original key
  for a quantum-resistant one. The old key can still sign a login message, so Nexus asks Ethereum
  how the account is controlled today, and lets the account's own contract decide when it has one
  (ERC-1271). That also lets contract wallets sign in.
- **An outage never looks like an empty wallet.** If Ethereum or one token's contract doesn't
  answer, the last balances stay. If prices are down, the last prices stay.
- **Alerts are claimed before they are sent,** so two overlapping checks send one notification.
- **Only Nexus's own scripts run on a page.** A fresh script nonce per visit keeps an injected
  script from asking a visitor's wallet for something Nexus never would.
- **Spam tokens are left out:** a token nobody prices only shows up if it is on the known list in
  [`lib/tokens.ts`](lib/tokens.ts).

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
   `NEXT_PUBLIC_DEMO_MODE=true` if you want the demo.
3. Run `npm run db:migrate` against that database, then deploy.

`vercel.json` checks alerts once a day, which is all Vercel's free plan allows. To check every
15 minutes instead, set the two values described in
[`check-alerts.yml`](.github/workflows/check-alerts.yml), or point any scheduler at
`/api/cron/alerts`.

Write the encryption into `DATABASE_URL` (`?sslmode=verify-full`). Nexus won't connect to a
database on another machine without `sslmode`, because the driver would quietly skip encryption.

## Encryption and quantum computers

Traffic recorded today could be decrypted by a future quantum computer, unless both ends agreed on
a key with a post-quantum method. The supported Node versions offer one (X25519MLKEM768) on every
connection Nexus opens. Whether it is used depends on the other end, and this shows which services
accept it:

```bash
npm run check:tls
```

Signing in is different. It relies on the signatures of today's Ethereum accounts, which a large
quantum computer could forge, and only Ethereum and the wallets can change that. A forged sign-in
would open someone's settings, email address and followed wallets. It could not move funds through
Nexus, because Nexus never asks a wallet for a transaction.

## Not in it yet

- NFTs, and chains other than Ethereum mainnet.
- Enjin's own blockchain. Its wallets use different addresses, so they can't be looked up from a
  MetaMask sign-in. An early client is in [`lib/enjin.ts`](lib/enjin.ts), not connected to
  anything.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS, Prisma 7, PostgreSQL, NextAuth, viem, TanStack Query,
Recharts, Vitest and Playwright.
