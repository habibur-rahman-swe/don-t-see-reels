# Website Break Reminder

A Chromium Manifest V3 extension that places a blurred reminder over Facebook,
YouTube, TikTok, Bilibili, Cricinfo (`cricinfo.com` and `espncricinfo.com`), and
selected Bangladeshi news pages after a shared timer expires.

The curated news-site list includes Prothom Alo, bdnews24.com, The Daily Star,
Dhaka Tribune, New Age, The Business Standard, The Financial Express, Daily Sun,
Bangladesh Pratidin, Kaler Kantho, Jugantor, Ittefaq, Samakal, Bangla Tribune,
Jago News, Banglanews24, RisingBD, Daily Janakantha, Daily Observer, Dhaka Post,
Desh Rupantor, Amader Shomoy, BSS, UNB, Daily Inqilab, Naya Diganta, and the
Somoy, Jamuna, Channel 24, Ekattor, News 24, NTV, RTV, Channel i, DBC, and
Independent news sites. The list is curated, not an automatic detector of every
Bangladeshi publisher.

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
