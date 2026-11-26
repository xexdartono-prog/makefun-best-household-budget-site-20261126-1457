# HearthLedger — Household Budget Planner

![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xexdartono-prog/makefun-best-household-budget-site-20261126-1457/rank.svg)
![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xexdartono-prog/makefun-best-household-budget-site-20261126-1457/reward.svg)

An entry for the make.fun bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457).

HearthLedger is a household budget planner that runs entirely in the browser. It
keeps a household's monthly money in one place: an overview dashboard, a budget
for every spending category, a searchable transaction tracker, savings goals,
bills and upcoming payments, and reports with charts. Every figure recalculates
as you edit — add a transaction, raise a category budget, mark a bill paid or
feed a savings goal, and the totals, bars and charts follow. Figures are stored
only in the browser's local storage; nothing is uploaded anywhere.

## Sections

- **Overview** — income, spending, savings and money left, budget bars for the
  biggest categories, recent transactions, bills coming up and goal progress.
- **Monthly Budget** — a planned amount per category against actual spending,
  editable in place, with near-limit and over-budget warnings.
- **Transactions** — every payment in and out, with search, type and category
  filters, and add / edit / delete.
- **Savings Goals** — targets with progress bars, monthly amounts needed to
  stay on track, and one-click contributions.
- **Bills & Payments** — upcoming and paid bills; marking one paid records it
  as a transaction automatically.
- **Reports** — spending by category as a donut chart, a six-month income /
  spending / savings trend, biggest payments and plain-language insights.
- **Household** — the people sharing the budget, income sources, CSV export
  and data reset.

## Running it

The site is static files under `app/` with no build step and no network
requests. Serve that folder with any static HTTP server and open it in a
browser, for example:

```
cd app && python3 -m http.server 8080
```

then visit `http://localhost:8080`. It works on desktop and phone sizes.

To produce the make.fun hand-in output (`app/`, `screenshots/` and
`dossier.json`) into a folder:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell and navigation
- `app/styles.css` — all styling, including the phone layout
- `app/data.js` — the sample household's starting figures
- `app/state.js` — storage, formatting and every total
- `app/charts.js` — hand-drawn SVG donut and trend charts
- `app/views.js` — the HTML for each section and modal form
- `app/app.js` — routing and control wiring
- `main.ts` — copies `app/` and `screenshots/` to the output and writes the dossier
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
