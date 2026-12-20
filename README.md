# AmazonBarePrice

**See the price. Not the bait.** AmazonBarePrice is a Chrome extension that rips the "just ₹2,431/month!" EMI pitch off every Amazon product page, so the number you judge is the number you pay.

[![CI](https://github.com/myselfshravan/AmazonBarePrice/actions/workflows/ci.yml/badge.svg)](https://github.com/myselfshravan/AmazonBarePrice/actions/workflows/ci.yml)
![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

https://github.com/user-attachments/assets/87a29f34-c398-407f-86a7-f03cb99ca230

[Watch on Google Drive instead](https://drive.google.com/file/d/1tCoGpVyMEOWjDak0czAGJcjrXcZAIIqM/view?usp=drive_link)

## Why it exists

Amazon puts the monthly EMI figure in giant type right under the price. It is anchoring, plain and simple: ₹2,431 feels cheap, ₹49,999 does not. AmazonBarePrice deletes that block the moment it appears, including on single-page navigations where Amazon swaps products without a reload. You get the bare price and decide like an adult.

## What it does

- **Kills the EMI block** (`#inemi_feature_div`) on every product page.
- **Speed mode** also hunts the stray EMI amount and tenure fragments anywhere on the page and removes them before you notice.
- **Soft-fade animation** (optional) so you can watch the bait dissolve, or turn it off for instant removal.
- **Follows you around**: a MutationObserver plus URL-change tracking catch EMI blocks that Amazon injects after load or on product switches.
- **10 Amazon storefronts**: .com, .in, .co.uk, .de, .fr, .it, .es, .ca, .com.au, .co.jp.
- **Zero data collection.** One permission (`storage`) for your two toggles. No network calls, no analytics.

## How it works

```mermaid
flowchart LR
    P[Amazon product page] -->|document_idle| C[content.js]
    S[(chrome.storage.sync<br/>animations / speed mode)] --> C
    U[popup.html toggles] -->|save| S
    U -->|runtime message| C
    C --> O[MutationObserver<br/>+ URL-change watcher]
    O -->|EMI node appears| R{Speed mode?}
    R -->|yes| X[Remove every EMI selector now]
    R -->|no| A[Highlight, fade, remove<br/>or instant if animations off]
```

Everything runs locally in a Manifest V3 content script. The popup writes your preferences to `chrome.storage.sync` and pings the active tab so changes apply without a refresh.

## Quickstart

1. Clone it:
   ```bash
   git clone https://github.com/myselfshravan/AmazonBarePrice.git
   ```
2. Open `chrome://extensions`, switch on **Developer mode**.
3. Click **Load unpacked** and pick the `AmazonBarePrice` folder.
4. Open any Amazon product page. The EMI block is gone. Click the toolbar icon to toggle animations or speed mode.

Works in any Chromium browser (Chrome, Edge, Brave, Arc).

## Develop and test

```bash
npm install
npm run lint   # syntax-checks every script
npm test       # runs the real content.js inside a jsdom Amazon page
```

The test suite loads the actual `content.js` into a simulated product page with a stubbed `chrome` API and proves the EMI block disappears while the real price stays, in normal mode, speed mode and for blocks injected after load. CI runs the same on every push.

## Tech stack

- Chrome Extensions Manifest V3 (content script, service worker, action popup)
- Vanilla JavaScript, HTML and CSS, no build step
- `node:test` + jsdom for tests, GitHub Actions for CI

## License

MIT, see [LICENSE](LICENSE). Built by [Shravan](https://github.com/myselfshravan).
