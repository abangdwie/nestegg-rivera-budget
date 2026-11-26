[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/abangdwie/nestegg-rivera-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/abangdwie/nestegg-rivera-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# NestEgg — Household Budget

NestEgg is a household budget site for one fictional family, the Riveras,
in November 2026. It plans the month in envelopes, tracks every spend as it
happens, keeps the bills on time and moves what is left into savings.

## What it does

- **Dashboard** — income in, spent so far, moved to savings, still to plan,
  plus a spending-by-category donut, bills still to pay, recent spending and
  savings-goal progress.
- **Transactions** — add an income, expense or savings transfer; search by
  description and filter by category; delete a mistake.
- **Budgets** — one envelope per category with a limit, a progress bar and
  an editable monthly limit.
- **Bills** — ten recurring bills; mark each paid or reopen it.
- **Goals** — four savings goals; add $25, $50, $100 or a custom amount.
- **Reports** — spending by category, a three-month trend and a month-by-month
  table with income, spending, savings and what was left over.
- **Settings** — rename the household, add or remove members, reset to the
  original November figures.

Everything is stored in the browser's localStorage. There is no account,
no sync and no network request.

## The numbers

November 2026, fictional seed data: $5,850 income (Maya $3,400 teaching,
Jordan $2,450 nursing), $3,447 spent across 28 expenses, $800 auto-transferred
to the emergency fund, $1,603 still to plan.

## Run it

Serve the `app/` folder with any static server and open `index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies, no framework. The charts are hand-built SVG.

## Hand-in

`main.ts` copies `app/` and `screenshots/` into the output directory and
writes `dossier.json` with the vendored make.fun library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built as an entry for the make.fun bounty "Make the best household budget
site" (best-household-budget-site-20261126-1457) — see the
[bounty page](https://make.fun/bounty/best-household-budget-site-20261126-1457).
