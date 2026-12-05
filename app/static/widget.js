(() => {
  "use strict";

  const scriptEl = document.currentScript;
  const ds = scriptEl ? scriptEl.dataset : {};
  const scriptOrigin = scriptEl && scriptEl.src ? new URL(scriptEl.src).origin : window.location.origin;

  const lang = ds.lang === "en" ? "en" : "ar";
  const isRtl = lang === "ar";
  const apiUrl = ds.apiUrl || `${scriptOrigin}/api/chat`;
  const brand = ds.brand || (isRtl ? "خدمة العملاء" : "Customer Support");
  const primaryColor = ds.primaryColor || "#1a73e8";
  const position = ds.position || (isRtl ? "left" : "right");
  const autoOpen = ds.autoOpen === "true";

  const copy = isRtl
    ? {
        subtitle: "متاح الآن • ردود فورية",
        welcome: "أهلاً بك! كيف يمكنني مساعدتك اليوم؟",
        placeholder: "اكتب سؤالك هنا...",
        error: "عذراً، تعذر الاتصال بالخادم حالياً. حاول مرة أخرى.",
        lowContext: "قد تحتاج لتواصل مباشر مع فريق الدعم لمزيد من التفاصيل.",
        openLabel: "فتح محادثة خدمة العملاء",
        closeLabel: "إغلاق المحادثة",
        sendLabel: "إرسال",
        quickQuestions: [
          "كم يستغرق التوصيل؟",
          "ما هي سياسة الاسترجاع؟",
          "ما هي طرق الدفع المتاحة؟",
        ],
      }
    : {
        subtitle: "Online now • Instant replies",
        welcome: "Hi there! How can I help you today?",
        placeholder: "Type your question...",
        error: "Sorry, we couldn't reach the support server right now.",
        lowContext: "You may want to reach out to live support for more details.",
        openLabel: "Open customer support chat",
        closeLabel: "Close chat",
        sendLabel: "Send",
        quickQuestions: [
          "How long does shipping take?",
          "What is your return policy?",
          "What payment methods do you accept?",
        ],
      };

  // Remove previous instance if re-initialized
  const existingHost = document.getElementById("google-support-widget-host");
  if (existingHost) existingHost.remove();

  const host = document.createElement("div");
  host.id = "google-support-widget-host";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });

  const sideProp = position === "left" ? "left: 20px;" : "right: 20px;";

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        --primary: ${primaryColor};
        --surface: #ffffff;
        --surface-container: #f0f4f9;
        --surface-subtle: #f8f9fa;
        --outline: #e8eaed;
        --ink: #202124;
        --ink-muted: #5f6368;
        --font: "Cairo", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-family: var(--font);
      }

      * { box-sizing: border-box; }

      .fab {
        position: fixed;
        bottom: 20px;
        ${sideProp}
        z-index: 2147483640;
        width: 58px;
        height: 58px;
        border-radius: 50%;
        border: none;
        background: var(--primary);
        color: #ffffff;
        display: grid;
        place-items: center;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(32, 33, 36, 0.28);
        transition: transform 180ms ease, box-shadow 180ms ease;
      }

      .fab:hover {
        transform: scale(1.06);
        box-shadow: 0 6px 20px rgba(32, 33, 36, 0.34);
      }

      .panel {
        position: fixed;
        bottom: 90px;
        ${sideProp}
        z-index: 2147483641;
        width: min(380px, calc(100vw - 24px));
        height: min(560px, calc(100dvh - 115px));
        background: var(--surface);
        border: 1px solid var(--outline);
        border-radius: 24px;
        box-shadow: 0 12px 36px rgba(32, 33, 36, 0.22);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        direction: ${isRtl ? "rtl" : "ltr"};
        font-family: var(--font);
        opacity: 0;
        transform: translateY(14px) scale(0.97);
        pointer-events: none;
        transition: opacity 180ms ease, transform 180ms ease;
      }

      .panel.open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }

      .g-bar {
        height: 3px;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        flex-shrink: 0;
      }
      .g-bar span:nth-child(1) { background: #4285f4; }
      .g-bar span:nth-child(2) { background: #ea4335; }
      .g-bar span:nth-child(3) { background: #fbbc04; }
      .g-bar span:nth-child(4) { background: #34a853; }

      .header {
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid var(--outline);
        background: var(--surface);
      }

      .header-info {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .avatar {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--primary) 12%, #ffffff);
        color: var(--primary);
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

      .title {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
        color: var(--ink);
        line-height: 1.25;
      }

      .subtitle {
        font-size: 12px;
        color: var(--ink-muted);
        display: flex;
        align-items: center;
        gap: 5px;
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #34a853;
        display: inline-block;
      }

      .close-btn {
        width: 34px;
        height: 34px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--ink-muted);
        display: grid;
        place-items: center;
        cursor: pointer;
      }

      .close-btn:hover {
        background: var(--surface-container);
        color: var(--ink);
      }

      .messages {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: var(--surface-subtle);
      }

      .msg {
        max-width: 85%;
        padding: 10px 14px;
        border-radius: 18px;
        font-size: 13.5px;
        line-height: 1.6;
        white-space: pre-wrap;
        word-wrap: break-word;
      }

      .msg.bot {
        align-self: flex-start;
        background: var(--surface);
        color: var(--ink);
        border: 1px solid var(--outline);
        border-start-start-radius: 4px;
      }

      .msg.user {
        align-self: flex-end;
        background: var(--primary);
        color: #ffffff;
        border-start-end-radius: 4px;
      }

      .msg.notice {
        align-self: flex-start;
        background: #fef7e0;
        color: #b06000;
        border: 1px solid #fdd663;
        font-size: 12px;
      }

      .quick-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 4px;
      }

      .quick-btn {
        border: 1px solid #dadce0;
        background: #ffffff;
        color: var(--ink);
        border-radius: 999px;
        padding: 6px 12px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 150ms ease, border-color 150ms ease;
      }

      .quick-btn:hover {
        background: var(--surface-container);
        border-color: var(--primary);
      }

      .typing {
        display: inline-flex;
        gap: 5px;
        padding: 10px 14px;
        background: var(--surface);
        border: 1px solid var(--outline);
        border-radius: 16px;
        align-self: flex-start;
      }

      .typing i {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        display: block;
        animation: bounce 1.2s infinite ease-in-out;
      }
      .typing i:nth-child(1) { background: #4285f4; }
      .typing i:nth-child(2) { background: #ea4335; animation-delay: 140ms; }
      .typing i:nth-child(3) { background: #fbbc04; animation-delay: 280ms; }
      .typing i:nth-child(4) { background: #34a853; animation-delay: 420ms; }

      @keyframes bounce {
        0%, 80%, 100% { transform: translateY(0); opacity: 0.55; }
        40% { transform: translateY(-5px); opacity: 1; }
      }

      .composer {
        padding: 10px 12px;
        background: var(--surface);
        border-top: 1px solid var(--outline);
      }

      .pill {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--surface-container);
        border-radius: 999px;
        padding: 4px 6px 4px 12px;
        border: 1.5px solid transparent;
      }

      .pill:focus-within {
        background: var(--surface);
        border-color: var(--primary);
      }

      .input {
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        font-family: inherit;
        font-size: 13.5px;
        color: var(--ink);
        padding: 6px 4px;
      }

      .send {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        background: var(--primary);
        color: #ffffff;
        display: grid;
        place-items: center;
        cursor: pointer;
        flex-shrink: 0;
      }

      .send:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    </style>

    <button type="button" class="fab" id="fabBtn" aria-label="${copy.openLabel}">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
      </svg>
    </button>

    <section class="panel" id="panel" role="dialog" aria-label="${brand}">
      <div class="g-bar"><span></span><span></span><span></span><span></span></div>
      <header class="header">
        <div class="header-info">
          <div class="avatar" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a9 9 0 0 0-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2a7 7 0 0 1 14 0v2h-4v8h4v1h-7v2h6c1.66 0 3-1.34 3-3V10a9 9 0 0 0-9-9z"/>
            </svg>
          </div>
          <div>
            <h2 class="title" id="brandEl"></h2>
            <div class="subtitle"><span class="dot"></span><span>${copy.subtitle}</span></div>
          </div>
        </div>
        <button type="button" class="close-btn" id="closeBtn" aria-label="${copy.closeLabel}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </header>

      <div class="messages" id="messages"></div>

      <form class="composer" id="form">
        <div class="pill">
          <input type="text" class="input" id="input" placeholder="${copy.placeholder}" maxlength="2000" />
          <button type="submit" class="send" id="sendBtn" disabled aria-label="${copy.sendLabel}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>
            </svg>
          </button>
        </div>
      </form>
    </section>
  `;

  const fabBtn = shadow.getElementById("fabBtn");
  const panel = shadow.getElementById("panel");
  const closeBtn = shadow.getElementById("closeBtn");
  const brandEl = shadow.getElementById("brandEl");
  const messagesEl = shadow.getElementById("messages");
  const form = shadow.getElementById("form");
  const input = shadow.getElementById("input");
  const sendBtn = shadow.getElementById("sendBtn");

  brandEl.textContent = brand;

  let isOpen = false;
  let sending = false;

  function appendMsg(text, cls) {
    const div = document.createElement("div");
    div.className = `msg ${cls}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function initWelcome() {
    appendMsg(copy.welcome, "bot");
    const quickWrap = document.createElement("div");
    quickWrap.className = "quick-wrap";
    copy.quickQuestions.forEach((q) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-btn";
      btn.textContent = q;
      btn.addEventListener("click", () => {
        quickWrap.remove();
        sendQuestion(q);
      });
      quickWrap.appendChild(btn);
    });
    messagesEl.appendChild(quickWrap);
  }

  async function sendQuestion(raw) {
    const question = raw.trim();
    if (!question || sending) return;

    sending = true;
    input.value = "";
    sendBtn.disabled = true;
    appendMsg(question, "user");

    const typing = document.createElement("div");
    typing.className = "typing";
    typing.innerHTML = "<i></i><i></i><i></i><i></i>";
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, provider: "gemini", filters: null }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      typing.remove();
      appendMsg(data.answer || copy.error, "bot");
      if (data.enough_context === false) {
        appendMsg(copy.lowContext, "notice");
      }
    } catch {
      typing.remove();
      appendMsg(copy.error, "bot");
    } finally {
      sending = false;
      sendBtn.disabled = input.value.trim().length === 0;
      input.focus();
    }
  }

  function setOpen(next) {
    isOpen = next;
    panel.classList.toggle("open", isOpen);
    if (isOpen) setTimeout(() => input.focus(), 180);
  }

  fabBtn.addEventListener("click", () => setOpen(!isOpen));
  closeBtn.addEventListener("click", () => setOpen(false));
  input.addEventListener("input", () => {
    sendBtn.disabled = sending || input.value.trim().length === 0;
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuestion(input.value);
  });

  initWelcome();
  if (autoOpen) setOpen(true);
})();

