# Style guide

How anything that carries my name should look: this site, the résumé, the email signature, proposals and outreach.

**Keep it true.** Any change to the look updates this file in the same pull request. If this file and the live site disagree, the live site wins, and this file gets fixed.

Values live in `app/globals.css` (tokens at the top). Use the tokens, never a copied hex or pixel value.

## The feel

Clean, minimal and calm. The less on screen, the better: only what matters, with plenty of white space. One direct message per page or picture. The same spacing, borders and corners everywhere, so it is recognisably mine.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | `#f2efe8` | `#171614` | Page |
| `--paper-raised` | `#e9e7e0` | `#1f1d1a` | Raised surfaces |
| `--well` | `#e6e2db` | `#24221f` | Behind pictures |
| `--ink` | `#21201d` | `#edeae3` | Text |
| `--ink-muted` | `#5d5b55` | `#a29e96` | Supporting text |
| `--ink-faint` | `#6e6c65` | `#8c887f` | Quiet labels and icons |
| `--line` | `#dfdcd6` | `#2e2b27` | 1px borders and rules |
| `--accent` | `#2563eb` | `#7c93f0` | The wordmark dot, the work frame, focus |
| `--pill` | `#171614` | `#edeae3` | Main button |

Several colours at once belong in the hero only (project links and the pixel scene). Everywhere else is paper, ink and the one blue.

## Type

| Font | Use |
| --- | --- |
| Funnel Display 400, 500 | Wordmark and lead text. 26px on phones, 32px from 680px, line height 1.15, letter spacing -0.03em |
| Funnel Sans 400, 500 | Everything else. 15px on 22px; 14px and 13px for small text |
| Caveat 400 | Short handwritten notes only, 20px, tilted about 4 degrees |
| Geist Mono | Code |

Section titles are body size at weight 500. Emphasis comes from weight and ink, not from size.

## Space and shape

- **Spacing:** 4, 8, 12, 16, 24, 32, 48, 80 (`--space-*`) and nothing in between. 80 between sections (48 on client pages), 16 between a section's title and its content.
- **Corners:** 6 for chips and labels, 14 for cards and pictures, fully round for buttons.
- **Columns:** 600px for reading, 560px for the hero lead, 960px for work, with 24px gutters.
- **Rows in a list line up the same way every time:** title and detail on the left, links pinned right.

## Pieces

- **Wordmark:** `destine` over `jonathan`, lowercase, Funnel Display 500, with a blue dot after the last name (`Wordmark.tsx`).
- **Main button:** one dark pill per group. Other actions beside it are underlined text links (`Actions.tsx`).
- **Cards and lists:** 1px `--line` border, 14px corners, no shadow.
- **Handwritten note:** Caveat with a small drawn arrow, at most one per screen (`Lead.tsx`).
- **Client pages:** wordmark × client logo at the top, then the same lead text and sections (`ProposalView.tsx`).
- **Introductions:** the first hello to a business (`IntroductionView.tsx`). Their logo in a 56px-high white tile, level with my wordmark, with "made for you :)", a pixel scene that fits their trade, one idea in lead text, bordered lists, and one 44px button. No price and no chasing.
- **Photo cards for WhatsApp:** square, 1080 × 1080, because WhatsApp trims taller pictures in the chat. Words 80px from the sides and 72px from the top, sticker clear of every edge, and nothing important in the bottom-left corner, where WhatsApp puts its HD badge.

## Pixel art and stickers

- **Pixel scene:** palms and a house by a river, drawn in cells from `lib/pixel/scene.ts`. It follows the visitor's time of day, season and holidays. New scenes reuse its palettes.
- **Link preview of the site:** 1200x630 on paper: the wordmark, big, Spark beside it, and the personal line under it (`app/opengraph-image.tsx`). The home page and every page without a picture of its own share it. Nothing sits below y 512, because X writes the page title over the bottom-left corner.
- **Link preview of an introduction:** the photo card, whole and full height in the middle of 1200x630, with the card's own background colour (its top-left corner) on both sides (`lib/proposals/share-card.ts`). Never crop a card for a preview.
- **Scenes for introductions:** a still picture with one pixel per cell in `public/pixel/`, scaled up without smoothing, and only the moving cells drawn over it (`lib/pixel/still.ts`). Cake on an island for bakeries, cakes by a lake for cakes made to order, cakes on a bench for custom cakes made by a team, a cake shop for cakes ready to go, food under a canopy for kitchens that deliver, a hall the day before for event planners, a gift list with a gift at each name for hamper shops, a cake class for businesses that teach what they make, a long table under a thatched hut for restaurants where groups book a table. An indoor scene holds still.
- **Stickers:** the Pixels set from [Winkfold](https://winkfold.akoder.xyz) (MIT, `@winkfold/avatars`). Spark sits beside the hero greeting, tilted -8 degrees. Crown sits on the footer line, tilted 6 degrees. On an introduction they swap: Crown is the business, Spark is me on the footer line.
- One sticker per spot. Stick to the Pixels set so stickers and scenes look like one hand drew them.

## Motion

Small and quick: short fades, a soft one-time blur-in, a press that shrinks a button slightly. Move things with `transform` and `opacity`, pause what is off screen, and hold still for reduced motion. If an effect lags, remove it.

## Words

- Plain words and short sentences. For a business owner, no tech terms.
- Personal line, never reworded: "I build full stack applications and the automations behind them".
- Say honestly what a project was: client work, group project or training.

## Never

- No orange in the design. Project screenshots keep their own colours.
- No photo of me on the site.
- No extra colours outside the hero.
- No gradients or emoji as decoration. The only shadow is under the small link preview in the hero.
- No spacing, corner or font size made up on the spot.
- No custom cursor across the site.
- No default error or empty pages.
