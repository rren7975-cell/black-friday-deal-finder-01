# Bargain Beacon — black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

[![rank](https://make.fun/badge/black-friday-deal-finder-01/rren7975-cell/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

[![reward](https://make.fun/badge/black-friday-deal-finder-01/rren7975-cell/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Bargain Beacon** is a Black Friday 2026 deal finder: 46 real deals from 6 stores (Amazon, Best Buy, Walmart, Target, Costco, eBay) across 9 categories, each with its sale price, usual price, discount, store link, the time its price was checked, and an honest verdict on whether it is really a deal. It works in a browser on desktop and phone, entirely from its own files — no network, no build step, no framework.

## What it does

- **The board** (`#/`) — all 46 deals as cards, sorted by biggest discount, with search and filters by category, store and discount (30%+, 40%+, 50%+) that visibly work, plus sorting by discount, dollars saved, price or store. Filter state lives in the hash, so a filtered view is a shareable link.
- **Deepest cuts** (`#/top`) — the 17 deals at 40% off or more, biggest discount first.
- **Deal pages** (`#/deal/<id>`) — the full facts for one deal: both prices, the discount and dollars saved, the verdict and the note behind it, when the price was checked and the source that reported it, plus the same product at another store where one was found (AirPods Pro 3: Amazon $149 vs Target $170).
- **How prices were checked** (`#/methods`) — the checking rules, the board at a glance, and the list of sources used.

## The deals

Every deal was found and checked on Black Friday itself, Friday 27 November 2026, by reading live deals roundups that name the store and the price, and recording the price, the usual price, the source and the check time. The verdict on each card is the site's honest read: "New low" only where the source reported the lowest price it had tracked (5 deals), "Strong price" for deep cuts, "Solid deal" for worthwhile cuts, and "Modest cut"/"Small cut" where the saving is small — the Nintendo Switch 2 bundle is labelled a small cut, not dressed up as a bargain. Store links go to the store's own search for the product, so each link opens the store and shows the matching product. Prices move during the sale: the site tells shoppers to confirm the price at the store before buying.

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome and at a phone size. The screenshots in `screenshots/` were taken of the site running this way (see `shots.json` for the views).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
