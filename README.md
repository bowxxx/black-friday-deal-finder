# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/bowxxx/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/bowxxx/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayProof — a Black Friday and Cyber Monday deal finder with 20 real deals, found and price-checked on 28 Nov 2026. Every deal shows its product, store, store link, sale price, usual price, discount and the time its price was checked, with a verdict that says whether the deal is really a deal. Search and filter by category, store and discount; sort by biggest cut, biggest saving, lowest price or A–Z. A static site — no network requests, works on desktop and phone.

## Run it

```sh
node main.ts
```

That copies `app/` and `screenshots/` to the output directory and writes `dossier.json`. To view the site locally, serve the `app/` folder with any static server and open `index.html` (for example `npx serve app` or `python3 -m http.server` inside `app/`).

## How prices were checked

Every deal was found in a named deals source (9to5Toys, Thurrott, Popular Science, Associated Press, dealnews, Benable) and re-checked by us on 28 Nov 2026. Each deal page names its source. The verdict is only about the depth of the cut against the usual price: 50%+ off is a Great deal, 30–49% a Solid deal, 15–29% a Decent deal, under 15% a Small saving. Prices move and stock runs out — always confirm the price at the store before you buy.

---

<sub>Entered on [make.fun](https://make.fun/?ref=8bevpj6h&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
