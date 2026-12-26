# NZ Bright-line Tax Check (`nz-brightline-tax`)

**Live App**: https://peterkuo.github.io/nz-brightline-tax/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable New Zealand (`NZ` region only) property tax estimator. Checks **Inland Revenue (IRD) 2-year Bright-line property rules (from 1 July 2024)**, **Main Home Exclusion** criteria, special transfer exemptions, and estimated **taxable capital gain at 2025–2026 NZ marginal income tax rates**.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Models New Zealand IRD's 2-year bright-line rule for disposals on or after 1 July 2024 and FY2025–2026 NZ individual income tax brackets (`10.5% / 17.5% / 30% / 33% / 39%`).

## Features

- **2-Year Bright-line Timeline**: Enter LINZ title / settlement start date and binding sale agreement end date to check whether the disposal falls inside the 2-year window, compute exact days held, and view the first tax-free sale date (`2 yrs + 1 day`).
- **Main Home Exclusion & Rollover Check**: Interactive verification for >50% area used as main home, >50% of ownership time, 2-uses-in-2-years / pattern rule, plus inherited and relationship/rollover transfer exemptions.
- **2025–2026 NZ Progressive Marginal Tax**: Calculates incremental income tax across New Zealand's 2025–2026 brackets (`$0–$15,600` 10.5%, `$15,601–$53,500` 17.5%, `$53,501–$78,100` 30%, `$78,101–$180,000` 33%, `$180,001+` 39%), including visual slice bars and ring-fenced loss notice when net gain ≤ $0.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Region & Language**: Supports English (`en`) UI per `(A)`-class New Zealand-specific rules (`NZ`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nz-brightline-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
