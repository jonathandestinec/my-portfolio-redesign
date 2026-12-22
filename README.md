# Destine Jonathan, portfolio

Personal portfolio for Destine Jonathan, a Full-stack Developer & Automation Engineer. It has a home page (works strip, experience, education, stack, GitHub activity, writing), a page for every menu entry (Works, Experience, Education, Stack, Writing, Contact), an AgroHub case study, a small MDX blog with RSS, a generated résumé PDF, and Open Graph images. Built with Next.js 16 (App Router, `cacheComponents`), React 19, Tailwind CSS and Motion. It works without JavaScript and honours reduced motion.

## Scripts

Uses [Bun](https://bun.sh).

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` / `bun run start` | Production build and server |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run test` | Unit tests (Vitest) |
| `bun run test:e2e` | Playwright, desktop and phone projects (builds and serves on :3100) |
| `bun run capture <project>` | Screenshot a live project (`agrohub` or `huddle`) into `captures/<project>/`, to upload through the admin panel |

## Environment variables

Copy `.env.example` to `.env.local`.

- `GITHUB_TOKEN` (optional): a read-only token with no scopes, used for the GraphQL contribution calendar. Without it (or if that call fails) the site reads the public calendar at `github.com/users/<login>/contributions`. Only if both fail does the grid show data labelled "sample data" (cached for minutes only, so it recovers quickly).
- `NEXT_PUBLIC_SITE_URL` (optional, local only): e.g. `http://localhost:3000`, so links made in the desk open on your computer. Any other value is ignored: links to clients, payment returns, emails, canonical URLs, the sitemap, RSS and the résumé always use `https://www.destine.dev` (`lib/site-url.ts`).

## Editing content: the admin panel

Content is edited in a private admin panel ([Keystatic](https://keystatic.com)), not in code.

- **Opening it:** go to your private entry address (`ADMIN_ENTRY_PATH`, set only in Vercel). It sets a 30-day cookie and opens the panel. Sign in with GitHub.
- **Saving:** each save is a commit to `master` on GitHub. Vercel redeploys and the change is live in about a minute. Every edit is in the git history, so any change can be undone.
- **What it edits:**

  | Section | File |
  | --- | --- |
  | Site & hero | `content/site.json` |
  | Projects (one per case study, ordered by *Order*; the first two are named in the hero) | `content/projects/<slug>.json` |
  | Client work & experiments | `content/playground.json` |
  | Experience | `content/experience.json` |
  | Education | `content/education.json` |
  | Stack | `content/stack.json` |
  | Writing (posts, with a rich editor) | `content/blog/<slug>.mdx` |

  Uploaded images are stored under `public/work/`, `public/logos/` and `public/blog/`. The résumé, sitemap and RSS update from the same files.
- **Hidden from visitors:** Keystatic always lives at `/keystatic` and `/api/keystatic`. `proxy.ts` (logic in `lib/admin-gate.ts`) answers those with the site's normal 404 unless the entry address was visited first. The panel is not linked anywhere, is not in the sitemap or robots.txt, and sends `noindex`. Saving also needs a GitHub account with write access to this repo.
- **Locally:** `bun run dev`, then open `http://localhost:3000/keystatic`. In development the panel edits the files on disk, and there is no gate.

### One-time setup (Vercel environment variables)

| Variable | What it is |
| --- | --- |
| `ADMIN_ENTRY_PATH` | The private entry address, e.g. `/studio-…` (letters, digits, `-` or `_`, at least 8 characters after the slash) |
| `ADMIN_GATE_TOKEN` | A long random string (32+ characters) that becomes the gate cookie |
| `KEYSTATIC_SECRET` | A long random string Keystatic uses to sign its session |
| `KEYSTATIC_GITHUB_CLIENT_ID` | From the GitHub App (below) |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | From the GitHub App (below) |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | The GitHub App's URL name |

GitHub App (GitHub → Settings → Developer settings → GitHub Apps → New GitHub App):

- **Homepage URL:** `https://destinejc.vercel.app`
- **Callback URL:** `https://destinejc.vercel.app/api/keystatic/github/oauth/callback`
- **Expire user authorization tokens:** on. **Webhook:** off.
- **Repository permissions:** Contents *Read and write*, Metadata *Read-only*.
- **Where can it be installed:** only on this account. After creating it, generate a client secret and install the app on this repository only.

Without these variables the site builds and runs normally, and the admin addresses simply answer 404.

## Client proposals

A private page per client at `/p/<client>-<random>`: both logos, the client's own words, relevant work from the portfolio, up to three priced options, and an agreement the client signs on the page (typed or drawn signature), followed by deposit and balance invoices. Both sides get a signed PDF with an audit page. Design: `docs/superpowers/specs/2026-11-20-client-proposals-design.md` and `…-proposals-v2-design.md`.

**Where things live.** The repo is public, so client data is not in it:

- Proposals, versions, views and signatures: Neon Postgres (project `portfolio-proposals`; schema in `db/migrations/`).
- Logos, signature images and signed PDFs: a **private** Vercel Blob store, served only through proposal routes.
- Reusable, non-private pieces are edited in Studio under **Proposals**: contract templates (`content/contracts/`), your defaults (`content/proposal-defaults.json`), and **work tags** on projects and client sites, which drive the "relevant work" suggestions.

**Using it.**

1. **Discovery first** (`/desk/discovery`). For each business you survey, note the five answers: how an order reaches them, what goes wrong (their exact words), how often and what it costs (the value number), who decides, and whether they'd look at something. **Start a proposal** pre-fills the client, "In your words", the objective and the signer.
2. **Proposal** (`/desk`). It opens with their words, then the objectives, relevant work, **up to three options** (each with deliverables and their format, a timeline in working days from the deposit, and a price; mark one as recommended), what's **out of scope**, what the client must supply, the **acceptance criteria**, and the **payment terms** (defaults: 50% deposit, deposit due in 3 days, balance due 15 days after acceptance, 1.5% a month late, work pauses at 10 working days late). Change the defaults in Studio under **Proposal defaults**.
3. **Preview**, then **Sign and send**. Copy the link and send it yourself. Your own visits never mark it viewed or send the "Opened" email, on any phone or computer where you've opened the desk. The page ends with "How to say yes": pick an option, sign, pay the deposit.
4. **When they sign**, the agreement is filled in for the option they picked, the signed PDF is stored, the **deposit invoice** is issued, and you get an email. The page then shows "Pay the deposit".
5. **Invoices** (`/i/<number>-<random>`, noindex) have the nine lines, a PDF, a **Paystack** button (naira, once `PAYSTACK_SECRET_KEY` is set) and your **bank details** from `/desk/settings`. A Paystack payment is marked paid only after the server verifies it. Mark bank transfers paid yourself in the proposal's **Invoices** panel.
6. **Mark work accepted** when the acceptance criteria are met. This issues the **balance invoice**, due in 15 days. Overdue invoices show how many working days late they are.

Editing after sending is fine: save, then **Send update**. The client can only sign the latest version.

**Paystack setup:** add `PAYSTACK_SECRET_KEY` in Vercel (sensitive). In the Paystack dashboard (Settings → API Keys & Webhooks), set the webhook URL to `https://destinejc.vercel.app/api/paystack/webhook`. Test with a test key first.

**How a signature is recorded.** Name, email, optional title, the signature image, time (UTC), IP address and browser, and a SHA-256 fingerprint of everything the client saw in that version (contract text, prices, scope, parties). Signing is a single database statement that only succeeds for the current version, before expiry, with a matching fingerprint. Proposal pages and files send `noindex` and `no-store` and never appear in the sitemap.

**Before relying on the contract:** `content/contracts/standard.json` is a starting template. Have a lawyer review it once.

**Emails** go only to you for now, from Resend's shared sender. To email clients too, verify a domain in Resend and set `PROPOSALS_FROM_EMAIL`.

**Local development.** Put a Neon *dev branch* URL in `.env.local` as `DATABASE_URL` (never production: the tests write to it). Without `ADMIN_GITHUB_ID`, `next dev` lets you into `/desk` without signing in. Files go to `.data/` when there is no Blob token. In a sandbox behind a proxy, run Node with `NODE_USE_ENV_PROXY=1`.

To apply migrations, in order: `DATABASE_URL=... bun scripts/migrate.ts db/migrations/0001_proposals.sql`, then `0002_options_invoices_discovery.sql` and `0003_introductions.sql`.

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Vercel (production: main branch; preview: dev branch) | Neon connection string |
| `ADMIN_GITHUB_ID` | Vercel | The only GitHub account allowed into `/desk` |
| `PROPOSALS_SECRET` | Vercel | Signs passcode cookies, hashes viewer IPs |
| `BLOB_READ_WRITE_TOKEN` | Vercel (added by connecting the Blob store) | Private file storage |
| `RESEND_API_KEY`, `PROPOSALS_NOTIFY_EMAIL` | Vercel | Opened, signed and paid emails to you |
| `PAYSTACK_SECRET_KEY` | Vercel (you add it) | Online invoice payments |

## Introductions

For a business you haven't spoken to yet: a private page at `/for/<business>-<random>` that opens with their logo and an idea, then what you noticed as a customer, what you'd propose, what changes for them, similar work and one button to message you on WhatsApp. It asks for nothing and shows no price. The page, the research, the photo card and the message that goes with it live together at `/desk/introductions`.

1. **New introduction**, then fill in the words and upload their logo and the photo card. **You're based in** is Abuja unless you pick Benin City: `[my city]` anywhere in the words becomes it. The desk lists what is still missing.
2. **Open the page** to check it. Your own visits aren't counted on any phone or computer where you've opened the desk (or tapped **Open the page**): a cookie that opens nothing else remembers the device for about a year. On a new device, or in a private window, open your private entry address once first.
3. Send the card and the message yourself, then **Mark as sent**. From then on the desk shows when the page is opened (link previews, scripts and pages a browser loads ahead of time are ignored). An open means someone with the link opened it on a device that isn't yours; it can't say who.
   When the link is shared, its preview shows that business's own card, made into a 1200x630 picture from the one saved in the desk (`/api/for/<key>/card`), or the site's own picture until there is a card. Change the card and new previews follow; a message already sent keeps the preview it was sent with.
4. When they reply, **Start a proposal** carries over the business, the contact, the logo, the similar work and your findings. Replace the findings with their own words before you send it.

The words are in Neon and the pictures in the private Blob store, like proposals: never put a business's name or research in this public repo. Pages send `noindex` and `no-store` and stay out of the sitemap. Pixel scenes are chosen per page and live in `lib/pixel/`.

Needs `db/migrations/0003_introductions.sql`, applied like the others.

## Before deploying

- [x] Site URL: defaults to `https://www.destine.dev` (`lib/site-url.ts`), the address destine.dev settles on; change it there if the domain ever changes.
- [ ] Review the two blog posts (Writing in the admin panel), or tick *Draft* on them.
- [ ] Confirm the drafted experience, education, stack notes and case-study text in the admin panel.
- [ ] Clean the test lot on the live AgroHub `/lots` page, run `bun run capture agrohub`, and upload the new screenshots in the admin panel.
- [ ] Set `GITHUB_TOKEN` so the activity grid shows real data.

## Credits

- Hero sticker from [stick-it-up](https://github.com/Sam721166/stick-it-up) © 2026 Samiran De, used under the Stick It Up Fair-Use & Community License (see `node_modules/stick-it-up/LICENSE`).
