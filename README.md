# Merchant Margin Lab

A lightweight, free, open-source calculator for e-commerce unit economics. It helps students and small merchants understand how pricing, fulfillment, payment processing, advertising and overhead interact.

**Status:** Early prototype (v0.1.0). No adoption or usage metrics have been established. This tool estimates scenarios; it is not a financial accounting system.

The initial prototype was prepared with AI assistance. Improvements are welcome, and calculation changes should be tested and reviewed before release.

## Getting started

Open `index.html` in a modern browser. No account, API, build step, network connection, or package installation is required. Alternatively, from this directory run `python3 -m http.server 8000` and visit http://localhost:8000.

Select a display currency and change the sample values to your real average per-order assumptions. Export a CSV to compare scenarios in a spreadsheet.

## What it calculates

- Average order revenue (price plus shipping charged) and variable costs.
- Contribution per order and contribution margin.
- Estimated monthly profit after fixed expenses, net margin, and break-even order volume.
- Maximum break-even advertising cost per acquisition (CPA), before and after overhead.
- Break-even return on ad spend (ROAS), plus a target-net-margin CPA.
- A transparent cost breakdown and downloadable CSV.

## Formulas

Let R = product price + shipping revenue. Payment fee = R × fee rate + flat fee.
Non-ad costs = product + shipping + packaging + payment fee + return reserve.
Pre-ad contribution = R − non-ad costs.
Contribution = pre-ad contribution − ad cost.
Contribution margin = contribution / R; undefined when revenue is zero.
Monthly profit = contribution × monthly orders − fixed expenses.
Full-cost break-even CPA = pre-ad contribution − fixed expenses / monthly orders.
Target CPA = full-cost break-even CPA − R × target net margin.
Break-even ROAS (before fixed expenses) = R / pre-ad contribution, when pre-ad contribution is positive and revenue is positive.
Break-even orders = ceiling(fixed expenses / contribution), when contribution is positive; zero if fixed expenses are zero. A negative CPA is an infeasible target, not a recommendation to spend a negative amount.

The model excludes taxes and assumes fixed average costs, order volume, and returns reserve. Currency labels do not convert prices. All figures are inputs or derived estimates; no external data is fetched.

## Development

The project has no third-party dependencies.

```sh
npm test
```

Node.js 18+ is required only to run tests. The calculation engine is isolated in `margin.js` so it can be reused independently of the UI.

## Help improve the project

See [CONTRIBUTING.md](CONTRIBUTING.md). Useful feedback includes transparent fee models, accessibility, edge cases, localization and clearer educational explanations. Please do not include customer data, bank details or advertising account credentials in issues.

## License

MIT. See [LICENSE](LICENSE).
