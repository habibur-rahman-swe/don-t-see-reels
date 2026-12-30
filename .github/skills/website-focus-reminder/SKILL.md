---
name: website-focus-reminder
description: Maintain the Chromium extension that reminds users to take a break from social, video, cricket, and selected Bangladeshi news sites.
---

# Website Focus Reminder

Use this guidance when changing this extension.

## Product behavior

- Keep a single shared timer across Facebook, YouTube, TikTok, Bilibili, Cricinfo
  (`cricinfo.com` and `espncricinfo.com`), and the curated Bangladesh news
  domains in the manifest and service worker.
- The timer runs whenever at least one matching tab is open; it does not depend
  on which matching tab is active.
- When the delay elapses, show the configured quote over every matching page
  with the page blurred.
- Clicking any reminder dismisses it across matching tabs and restarts the
  shared timer.
- When the last matching tab closes, clear the timer and any active reminder.
- Incognito support depends on the user enabling incognito access for the
  extension in the browser.
- Document that news coverage is curated rather than exhaustive.

## Engineering constraints

- Target Chromium Manifest V3; keep permissions and host access limited to
  what the behavior requires.
- Persist timer state because service workers may be suspended.
- Keep the popup simple: minutes and quote, with clear validation and save
  feedback.
- Isolate reminder markup and styling from website CSS.
- Verify changes with the available project checks, and document any manual
  browser verification required.
