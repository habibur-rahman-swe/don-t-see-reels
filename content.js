(() => {
  const HOST_ID = "website-break-reminder-host";
  let host;
  let shadow;

  function getShadowRoot() {
    if (shadow) {
      return shadow;
    }

    host = document.createElement("div");
    host.id = HOST_ID;
    host.style.cssText =
      "all:initial;position:fixed;inset:0;z-index:2147483647;display:none;";
    shadow = host.attachShadow({ mode: "closed" });
    document.documentElement.appendChild(host);
    return shadow;
  }

  function showReminder(quote) {
    const root = getShadowRoot();
    root.replaceChildren();

    const style = document.createElement("style");
    style.textContent = `
      :host { all: initial; }
      .backdrop {
        position: fixed;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 24px;
        box-sizing: border-box;
        background: rgba(12, 18, 30, 0.26);
        backdrop-filter: blur(9px);
        -webkit-backdrop-filter: blur(9px);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        cursor: pointer;
      }
      .card {
        width: min(440px, 100%);
        box-sizing: border-box;
        padding: 32px 28px;
        border: 1px solid rgba(255, 255, 255, 0.72);
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.96);
        color: #172033;
        text-align: center;
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.2);
        cursor: pointer;
      }
      .label {
        margin: 0 0 12px;
        color: #52617a;
        font-size: 13px;
        font-weight: 650;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .quote {
        margin: 0;
        font-size: clamp(22px, 4vw, 30px);
        font-weight: 650;
        line-height: 1.35;
        overflow-wrap: anywhere;
      }
      .hint {
        margin: 18px 0 0;
        color: #667085;
        font-size: 14px;
      }
    `;

    const backdrop = document.createElement("div");
    backdrop.className = "backdrop";
    backdrop.setAttribute("role", "button");
    backdrop.setAttribute("tabindex", "0");
    backdrop.setAttribute("aria-label", "Dismiss break reminder");

    const card = document.createElement("section");
    card.className = "card";

    const label = document.createElement("p");
    label.className = "label";
    label.textContent = "A little reminder";

    const quoteText = document.createElement("p");
    quoteText.className = "quote";
    quoteText.textContent = quote;

    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Click anywhere to continue";

    card.append(label, quoteText, hint);
    backdrop.appendChild(card);
    root.append(style, backdrop);

    backdrop.addEventListener("click", dismiss);
    backdrop.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        dismiss();
      }
    });

    host.style.display = "block";
  }

  function dismiss() {
    if (host) {
      host.style.display = "none";
    }
    chrome.runtime.sendMessage({ type: "dismiss-reminder" });
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "show-reminder") {
      showReminder(message.quote);
    } else if (message.type === "dismiss-reminder" && host) {
      host.style.display = "none";
    }
  });

  chrome.storage.local.get(["delayMinutes", "quote", "reminderVisible"], (state) => {
    if (state.reminderVisible) {
      showReminder(state.quote || "Take a breath. Your time is yours.");
    }
  });
})();
