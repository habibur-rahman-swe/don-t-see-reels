const ALARM_NAME = "break-reminder";
const WATCHED_DOMAINS = [
  "youtube.com",
  "tiktok.com",
  "bilibili.com",
  "facebook.com",
  "cricinfo.com",
  "espncricinfo.com",
  "prothomalo.com",
  "bdnews24.com",
  "thedailystar.net",
  "dhakatribune.com",
  "newagebd.net",
  "tbsnews.net",
  "thefinancialexpress.com.bd",
  "daily-sun.com",
  "bangladeshpratidin.com",
  "kalerkantho.com",
  "jugantor.com",
  "ittefaq.com.bd",
  "samakal.com",
  "banglatribune.com",
  "jagonews24.com",
  "banglanews24.com",
  "risingbd.com",
  "dailyjanakantha.com",
  "dailyobserverbd.com",
  "dhakapost.com",
  "deshrupantor.com",
  "dainikamadershomoy.com",
  "bssnews.net",
  "unb.com.bd",
  "dailyinqilab.com",
  "dailynayadiganta.com",
  "somoynews.tv",
  "jamuna.tv",
  "channel24bd.tv",
  "ekattor.tv",
  "news24bd.tv",
  "ntvbd.com",
  "rtvonline.com",
  "channelionline.com",
  "dbcnews.tv",
  "independent24.com"
];
const DEFAULT_SETTINGS = {
  delayMinutes: 20,
  quote: "Take a breath. Your time is yours."
};

function isWatchedUrl(url) {
  if (!url) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return false;
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    return WATCHED_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  } catch (error) {
    return false;
  }
}

async function getWatchedTabs() {
  const tabs = await chrome.tabs.query({});
  return tabs.filter((tab) => tab.id !== undefined && isWatchedUrl(tab.url));
}

async function getState() {
  const stored = await chrome.storage.local.get([
    "delayMinutes",
    "quote",
    "startedAt",
    "reminderVisible"
  ]);
  return {
    ...DEFAULT_SETTINGS,
    startedAt: null,
    reminderVisible: false,
    ...stored
  };
}

async function notifyTab(tabId, message) {
  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch (error) {
    console.warn(`Could not notify watched tab ${tabId}:`, error);
  }
}

async function notifyWatchedTabs(tabs, message) {
  await Promise.all(tabs.map((tab) => notifyTab(tab.id, message)));
}

async function synchronizeTimer() {
  const [tabs, state] = await Promise.all([getWatchedTabs(), getState()]);

  if (tabs.length === 0) {
    await chrome.alarms.clear(ALARM_NAME);
    if (state.startedAt !== null || state.reminderVisible) {
      await chrome.storage.local.set({
        startedAt: null,
        reminderVisible: false
      });
    }
    return;
  }

  if (state.reminderVisible) {
    await chrome.alarms.clear(ALARM_NAME);
    await notifyWatchedTabs(tabs, {
      type: "show-reminder",
      quote: state.quote
    });
    return;
  }

  const startedAt = state.startedAt ?? Date.now();
  if (state.startedAt === null) {
    await chrome.storage.local.set({ startedAt });
  }

  const delayMs = state.delayMinutes * 60 * 1000;
  const remainingMs = startedAt + delayMs - Date.now();

  if (remainingMs <= 0) {
    await chrome.storage.local.set({ reminderVisible: true });
    await chrome.alarms.clear(ALARM_NAME);
    await notifyWatchedTabs(tabs, {
      type: "show-reminder",
      quote: state.quote
    });
    return;
  }

  await chrome.alarms.create(ALARM_NAME, {
    when: startedAt + delayMs
  });
}

async function dismissReminder() {
  const tabs = await getWatchedTabs();
  if (tabs.length === 0) {
    await chrome.storage.local.set({
      startedAt: null,
      reminderVisible: false
    });
    await chrome.alarms.clear(ALARM_NAME);
    return;
  }

  await chrome.storage.local.set({
    startedAt: Date.now(),
    reminderVisible: false
  });
  await notifyWatchedTabs(tabs, { type: "dismiss-reminder" });
  await synchronizeTimer();
}

chrome.runtime.onInstalled.addListener(() => {
  synchronizeTimer();
});

chrome.runtime.onStartup.addListener(() => {
  synchronizeTimer();
});

chrome.tabs.onCreated.addListener(() => {
  synchronizeTimer();
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    if (isWatchedUrl(tab.url) || changeInfo.url) {
      synchronizeTimer();
    }
  }
});

chrome.tabs.onRemoved.addListener(() => {
  synchronizeTimer();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    synchronizeTimer();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  let operation;
  if (message.type === "settings-updated") {
    operation = synchronizeTimer();
  } else if (message.type === "dismiss-reminder") {
    operation = dismissReminder();
  } else {
    return false;
  }

  operation
    .then(() => sendResponse({ ok: true }))
    .catch((error) => {
      console.error("Could not update the break reminder:", error);
      sendResponse({ ok: false, error: String(error) });
    });
  return true;
});

synchronizeTimer();
