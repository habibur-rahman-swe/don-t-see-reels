# Website Break Reminder

A Chromium Manifest V3 extension that places a blurred reminder over YouTube,
TikTok, and Bilibili pages after a shared timer expires.

## Install for development

1. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
4. Open the extension popup to set the delay and quote.

The shared timer runs while at least one watched tab is open. It includes
background tabs. Closing all watched tabs resets it; clicking a reminder
dismisses it everywhere and restarts the timer.

To include incognito tabs, enable **Allow in Incognito** on the extension's
details page. The extension can blur website pages, not browser controls.
