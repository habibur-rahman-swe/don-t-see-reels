const form = document.getElementById("settings-form");
const delayInput = document.getElementById("delay-minutes");
const quoteInput = document.getElementById("quote");
const status = document.getElementById("status");

function showStatus(message, isError) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

chrome.storage.local.get(["delayMinutes", "quote"], (settings) => {
  if (chrome.runtime.lastError) {
    showStatus("Could not load settings.", true);
    console.error(chrome.runtime.lastError.message);
    return;
  }

  delayInput.value = settings.delayMinutes ?? 20;
  quoteInput.value = settings.quote ?? "Take a breath. Your time is yours.";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const delayMinutes = Number(delayInput.value);
  const quote = quoteInput.value.trim();
  if (!Number.isInteger(delayMinutes) || delayMinutes < 1 || delayMinutes > 1440) {
    showStatus("Choose a whole number from 1 to 1440 minutes.", true);
    return;
  }
  if (!quote) {
    showStatus("Add a quote before saving.", true);
    return;
  }

  chrome.storage.local.set({ delayMinutes, quote }, () => {
    if (chrome.runtime.lastError) {
      showStatus("Could not save settings.", true);
      console.error(chrome.runtime.lastError.message);
      return;
    }

    chrome.runtime.sendMessage({ type: "settings-updated" }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus("Settings saved, but the timer could not be updated.", true);
        console.error(chrome.runtime.lastError.message);
        return;
      }
      if (!response || !response.ok) {
        showStatus("Settings saved, but the timer could not be updated.", true);
        console.error(response ? response.error : "No response from service worker.");
        return;
      }
      showStatus("Settings saved.", false);
    });
  });
});
