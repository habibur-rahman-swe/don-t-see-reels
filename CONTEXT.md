# Website Break Reminder

## Purpose

A small Chromium browser extension that interrupts extended visits to Facebook,
YouTube, TikTok, Bilibili, Cricinfo, and a curated selection of Bangladeshi news
websites with a user-configured quote.

## User experience

- The popup has a minutes field and a quote field.
- One shared timer runs while at least one matching website tab is open.
- Once the configured time elapses, every matching website page gets a full-page
  blurred overlay displaying the quote.
- Clicking the overlay dismisses it in all matching tabs and restarts the
  shared timer.
- Closing the last matching tab resets the timer.
- Incognito tabs are supported when the user enables the extension's incognito
  access in the browser.
- News-site coverage is limited to the curated domains listed in `README.md`;
  it does not automatically identify every Bangladeshi news publisher.
- Cricinfo pages on `cricinfo.com` and `espncricinfo.com` are both watched.
- Facebook pages on `facebook.com` and its subdomains are watched.

## Implementation

- Chromium Manifest V3, using a service worker, content script, popup, storage,
  and alarms.
- The timer state is stored in `chrome.storage.local` so it survives service
  worker suspension and browser restarts.
- Overlay markup and styles are isolated in a Shadow DOM to avoid site CSS
  interference.
- The extension blurs website content, not the browser toolbar or tab strip.
