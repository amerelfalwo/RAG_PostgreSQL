(() => {
  "use strict";

  const I18N = {
    ar: {
      dir: "rtl",
      brandTitle: "مركز المساعدة",
      statusOnline: "متاح الآن • ردود فورية",
      statusOffline: "تعذر الاتصال بالخادم",
      embedBtn: "تضمين في موقعك",
      heroBadge: "مساعد خدمة العملاء الذكي",
      heroTitle: "كيف يمكننا مساعدتك اليوم؟",
      heroSubtitle:
        "اختر قسماً أو اكتب سؤالك مباشرة للحصول على إجابة دقيقة وفورية من قاعدة المعرفة.",
      placeholder: "اكتب سؤالك هنا... (مثال: كم يستغرق التوصيل؟)",
      disclaimer:
        "يعتمد المساعد الذكي على قاعدة المعرفة الخاصة بالموقع. للطلبات العاجلة يرجى التواصل مع الدعم المباشر.",
      embedTitle: "تضمين خدمة العملاء في أي موقع",
      embedDesc:
        "أضف هذا السطر داخل وسم <body> في أي موقع (HTML، React، Next.js، WordPress، Shopify) لتفعيل زر المحادثة العائم بثيم Google تلقائياً.",
      brandNameLabel: "اسم الموقع / العلامة التجارية",
      colorLabel: "اللون الأساسي",
      copyCode: "نسخ الكود",
      copied: "تم النسخ!",
      previewWidget: "تجربة الويدجت العائم هنا",
      thoughtsTitle: "تفاصيل التحليل والبحث",
      lowContextWarning:
        "لم تتوفر تفاصيل كافية في قاعدة المعرفة — يُنصح بالتواصل مع فريق الدعم المباشر.",
      errorMessage:
        "عذراً، حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى بعد قليل.",
      feedbackThanks: "شكراً لملاحظتك!",
      newChatCleared: "تم بدء محادثة جديدة",
      categories: [
        { key: null, label: "الكل", icon: "apps" },
        { key: "الشحن", label: "الشحن", icon: "local_shipping" },
        { key: "الاسترجاع", label: "الاسترجاع", icon: "assignment_return" },
        { key: "الدفع", label: "الدفع", icon: "credit_card" },
        { key: "الحسابات", label: "الحسابات", icon: "manage_accounts" },
        { key: "الضمان", label: "الضمان", icon: "verified_user" },
      ],
      suggestions: [
        { cat: "الشحن", icon: "local_shipping", q: "كم يستغرق التوصيل وهل يوجد شحن دولي؟" },
        { cat: "الاسترجاع", icon: "assignment_return", q: "ما هي سياسة الاسترجاع ومتى أسترد أموالي؟" },
        { cat: "الدفع", icon: "credit_card", q: "ما هي طرق الدفع المتاحة وهل يوجد تقسيط؟" },
        { cat: "الضمان", icon: "verified_user", q: "ما هي مدة الضمان وكيف أتواصل مع الصيانة؟" },
      ],
    },
    en: {
      dir: "ltr",
      brandTitle: "Help Center",
      statusOnline: "Online now • Instant replies",
      statusOffline: "Server unreachable",
      embedBtn: "Embed on your site",
      heroBadge: "AI Customer Support Assistant",
      heroTitle: "How can we help you today?",
      heroSubtitle:
        "Pick a topic or ask any question to get an accurate, instant answer from our knowledge base.",
      placeholder: "Ask a question... (e.g., How long does shipping take?)",
      disclaimer:
        "Responses are generated from the site's knowledge base. For urgent issues, please contact live support.",
      embedTitle: "Embed Customer Support on Any Website",
      embedDesc:
        "Paste this single script tag before </body> on any website (HTML, React, Next.js, WordPress, Shopify) to add the floating Google-themed support widget.",
      brandNameLabel: "Website / Brand Name",
      colorLabel: "Accent Color",
      copyCode: "Copy snippet",
      copied: "Copied!",
      previewWidget: "Preview floating widget here",
      thoughtsTitle: "Reasoning & retrieval steps",
      lowContextWarning:
        "Limited information was found in the knowledge base — consider contacting live support.",
      errorMessage:
        "Sorry, we couldn't reach the support service. Please try again in a moment.",
      feedbackThanks: "Thanks for your feedback!",
      newChatCleared: "Started a new conversation",
      categories: [
        { key: null, label: "All", icon: "apps" },
        { key: "الشحن", label: "Shipping", icon: "local_shipping" },
        { key: "الاسترجاع", label: "Returns", icon: "assignment_return" },
        { key: "الدفع", label: "Payments", icon: "credit_card" },
        { key: "الحسابات", label: "Accounts", icon: "manage_accounts" },
        { key: "الضمان", label: "Warranty", icon: "verified_user" },
      ],
      suggestions: [
        { cat: "الشحن", icon: "local_shipping", q: "How long does shipping take and do you ship internationally?" },
        { cat: "الاسترجاع", icon: "assignment_return", q: "What is your return policy and refund timeline?" },
        { cat: "الدفع", icon: "credit_card", q: "What payment methods and installment plans are available?" },
        { cat: "الضمان", icon: "verified_user", q: "What is the warranty duration and how do I contact support?" },
      ],
    },
  };

  // Optional URL query overrides (?brand=MyStore&lang=en&color=%23188038)
  const params = new URLSearchParams(window.location.search);
  const customBrand = params.get("brand");
  const customColor = params.get("color");

  const state = {
    lang: params.get("lang") === "en" ? "en" : localStorage.getItem("cs_lang") || "ar",
    theme: localStorage.getItem("cs_theme") || "light",
    selectedCategory: null,
    isSending: false,
    embedColor: customColor || "#1a73e8",
    messages: [],
  };

  // DOM Elements
  const els = {
    html: document.documentElement,
    brandTitle: document.getElementById("brandTitle"),
    statusDot: document.getElementById("statusDot"),
    statusText: document.getElementById("statusText"),
    welcomeView: document.getElementById("welcomeView"),
    heroCategoryChips: document.getElementById("heroCategoryChips"),
    compactFilters: document.getElementById("compactFilters"),
    suggestionsGrid: document.getElementById("suggestionsGrid"),
    messagesList: document.getElementById("messagesList"),
    chatStage: document.getElementById("chatStage"),
    chatForm: document.getElementById("chatForm"),
    messageInput: document.getElementById("messageInput"),
    sendBtn: document.getElementById("sendBtn"),
    langToggleBtn: document.getElementById("langToggleBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),
    newChatBtn: document.getElementById("newChatBtn"),
    embedBtn: document.getElementById("embedBtn"),
    embedModal: document.getElementById("embedModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    embedBrandInput: document.getElementById("embedBrandInput"),
    colorSwatches: document.getElementById("colorSwatches"),
    embedCodePre: document.getElementById("embedCodePre"),
    copyEmbedBtn: document.getElementById("copyEmbedBtn"),
    copyEmbedLabel: document.getElementById("copyEmbedLabel"),
    previewWidgetBtn: document.getElementById("previewWidgetBtn"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  function t(key) {
    return I18N[state.lang][key];
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2200);
  }

  function applyTheme() {
    els.html.setAttribute("data-theme", state.theme);
    els.themeIcon.textContent = state.theme === "dark" ? "light_mode" : "dark_mode";
    localStorage.setItem("cs_theme", state.theme);
    if (customColor && state.theme === "light") {
      document.documentElement.style.setProperty("--g-blue", customColor);
    }
  }

  function applyLanguage() {
    const dict = I18N[state.lang];
    els.html.lang = state.lang;
    els.html.dir = dict.dir;
    localStorage.setItem("cs_lang", state.lang);

    els.brandTitle.textContent = customBrand || dict.brandTitle;
    els.statusText.textContent = dict.statusOnline;
    els.messageInput.placeholder = dict.placeholder;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    if (customBrand) {
      els.embedBrandInput.value = customBrand;
    } else if (els.embedBrandInput.value === "خدمة العملاء" || els.embedBrandInput.value === "Customer Support") {
      els.embedBrandInput.value = state.lang === "ar" ? "خدمة العملاء" : "Customer Support";
    }

    renderCategories();
    renderSuggestions();
    updateEmbedSnippet();
  }

  function renderCategories() {
    const cats = t("categories");
    [els.heroCategoryChips, els.compactFilters].forEach((container) => {
      container.innerHTML = "";
      cats.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chip-btn${state.selectedCategory === cat.key ? " active" : ""}`;
        btn.setAttribute("aria-pressed", String(state.selectedCategory === cat.key));

        const icon = document.createElement("span");
        icon.className = "material-symbols-rounded";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = cat.icon;

        const label = document.createElement("span");
        label.textContent = cat.label;

        btn.append(icon, label);
        btn.addEventListener("click", () => {
          state.selectedCategory = cat.key;
          renderCategories();
          renderSuggestions();
        });
        container.appendChild(btn);
      });
    });
  }

  function renderSuggestions() {
    const suggestions = t("suggestions");
    const filtered = state.selectedCategory
      ? suggestions.filter((s) => s.cat === state.selectedCategory)
      : suggestions;
    const list = filtered.length > 0 ? filtered : suggestions;

    els.suggestionsGrid.innerHTML = "";
    list.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "suggestion-card";

      const iconWrap = document.createElement("div");
      iconWrap.className = "suggestion-icon";
      const icon = document.createElement("span");
      icon.className = "material-symbols-rounded";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.icon;
      iconWrap.appendChild(icon);

      const body = document.createElement("div");
      body.className = "suggestion-body";

      const catMeta = t("categories").find((c) => c.key === item.cat);
      const catEl = document.createElement("span");
      catEl.className = "suggestion-cat";
      catEl.textContent = catMeta ? catMeta.label : item.cat;

      const qEl = document.createElement("span");
      qEl.className = "suggestion-q";
      qEl.textContent = item.q;

      body.append(catEl, qEl);
      card.append(iconWrap, body);
      card.addEventListener("click", () => sendMessage(item.q));
      els.suggestionsGrid.appendChild(card);
    });
  }

  function formatTime() {
    return new Date().toLocaleTimeString(state.lang === "ar" ? "ar-EG" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function scrollToBottom() {
    els.chatStage.scrollTo({
      top: els.chatStage.scrollHeight,
      behavior: "smooth",
    });
  }

  function createAvatar(role) {
    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.setAttribute("aria-hidden", "true");

    const icon = document.createElement("span");
    icon.className = "material-symbols-rounded icon-filled";
    icon.textContent = role === "user" ? "person" : "support_agent";
    avatar.appendChild(icon);
    return avatar;
  }

  function appendUserMessage(text) {
    els.welcomeView.classList.add("hidden");
    els.compactFilters.classList.remove("hidden");

    const row = document.createElement("article");
    row.className = "msg-row user";

    const content = document.createElement("div");
    content.className = "msg-content";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = text;

    const meta = document.createElement("div");
    meta.className = "msg-meta";
    const time = document.createElement("span");
    time.className = "msg-time";
    time.textContent = formatTime();
    meta.appendChild(time);

    content.append(bubble, meta);
    row.append(createAvatar("user"), content);
    els.messagesList.appendChild(row);
    scrollToBottom();
  }

  function appendTypingIndicator() {
    const row = document.createElement("div");
    row.className = "msg-row assistant";
    row.id = "typingRow";

    const bubble = document.createElement("div");
    bubble.className = "typing-bubble";
    bubble.setAttribute("aria-label", "جاري الكتابة");
    for (let i = 0; i < 4; i += 1) {
      const dot = document.createElement("span");
      dot.className = "typing-dot";
      bubble.appendChild(dot);
    }

    row.append(createAvatar("assistant"), bubble);
    els.messagesList.appendChild(row);
    scrollToBottom();
    return row;
  }

  function appendAssistantMessage({ answer, thoughts = [], enoughContext = true, isError = false }) {
    const row = document.createElement("article");
    row.className = "msg-row assistant";

    const content = document.createElement("div");
    content.className = "msg-content";

    const bubble = document.createElement("div");
    bubble.className = `msg-bubble${isError ? " error-bubble" : ""}`;
    bubble.textContent = answer;
    content.appendChild(bubble);

    if (!isError && enoughContext === false) {
      const notice = document.createElement("div");
      notice.className = "context-notice";
      const icon = document.createElement("span");
      icon.className = "material-symbols-rounded";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "info";
      const text = document.createElement("span");
      text.textContent = t("lowContextWarning");
      notice.append(icon, text);
      content.appendChild(notice);
    }

    if (!isError && Array.isArray(thoughts) && thoughts.length > 0) {
      const details = document.createElement("details");
      details.className = "thoughts-details";

      const summary = document.createElement("summary");
      const icon = document.createElement("span");
      icon.className = "material-symbols-rounded";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "psychology";
      const sumText = document.createElement("span");
      sumText.textContent = t("thoughtsTitle");
      summary.append(icon, sumText);

      const ul = document.createElement("ul");
      thoughts.forEach((step) => {
        const li = document.createElement("li");
        li.textContent = step;
        ul.appendChild(li);
      });

      details.append(summary, ul);
      content.appendChild(details);
    }

    // Meta actions (Copy, Thumbs Up, Thumbs Down, Timestamp)
    const meta = document.createElement("div");
    meta.className = "msg-meta";

    if (!isError) {
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "meta-btn";
      copyBtn.title = t("copyCode");
      copyBtn.setAttribute("aria-label", "Copy answer");
      copyBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">content_copy</span>';
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(answer);
          showToast(t("copied"));
        } catch {
          showToast(t("copied"));
        }
      });

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "meta-btn";
      upBtn.setAttribute("aria-label", "Helpful");
      upBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">thumb_up</span>';

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "meta-btn";
      downBtn.setAttribute("aria-label", "Not helpful");
      downBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">thumb_down</span>';

      upBtn.addEventListener("click", () => {
        upBtn.classList.add("active");
        downBtn.classList.remove("active");
        showToast(t("feedbackThanks"));
      });
      downBtn.addEventListener("click", () => {
        downBtn.classList.add("active");
        upBtn.classList.remove("active");
        showToast(t("feedbackThanks"));
      });

      meta.append(copyBtn, upBtn, downBtn);
    }

    const time = document.createElement("span");
    time.className = "msg-time";
    time.textContent = formatTime();
    meta.appendChild(time);

    content.appendChild(meta);
    row.append(createAvatar("assistant"), content);
    els.messagesList.appendChild(row);
    scrollToBottom();
  }

  async function sendMessage(rawText) {
    const question = rawText.trim();
    if (!question || state.isSending) return;

    state.isSending = true;
    els.sendBtn.disabled = true;
    els.messageInput.value = "";
    autoResizeInput();

    appendUserMessage(question);
    const typingRow = appendTypingIndicator();

    const payload = {
      question,
      provider: "gemini",
      filters: state.selectedCategory
        ? { category: { $eq: state.selectedCategory } }
        : null,
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      typingRow.remove();
      appendAssistantMessage({
        answer: data.answer || t("errorMessage"),
        thoughts: data.thoughts || [],
        enoughContext: data.enough_context !== false,
      });
    } catch (err) {
      console.error("Chat error:", err);
      typingRow.remove();
      appendAssistantMessage({
        answer: t("errorMessage"),
        isError: true,
      });
    } finally {
      state.isSending = false;
      updateSendState();
      els.messageInput.focus();
    }
  }

  function autoResizeInput() {
    els.messageInput.style.height = "auto";
    els.messageInput.style.height = `${Math.min(els.messageInput.scrollHeight, 160)}px`;
  }

  function updateSendState() {
    els.sendBtn.disabled = state.isSending || els.messageInput.value.trim().length === 0;
  }

  function updateEmbedSnippet() {
    const origin = window.location.origin;
    const brand = (els.embedBrandInput.value || "خدمة العملاء").replace(/"/g, "&quot;");
    const snippet = `<script\n  src="${origin}/static/widget.js"\n  data-api-url="${origin}/api/chat"\n  data-brand="${brand}"\n  data-lang="${state.lang}"\n  data-primary-color="${state.embedColor}"\n></script>`;
    els.embedCodePre.textContent = snippet;
  }

  async function checkHealth() {
    try {
      const res = await fetch("/api/health");
      if (!res.ok) throw new Error("unhealthy");
      els.statusDot.classList.remove("offline");
      els.statusText.textContent = t("statusOnline");
    } catch {
      els.statusDot.classList.add("offline");
      els.statusText.textContent = t("statusOffline");
    }
  }

  // Event Listeners
  els.messageInput.addEventListener("input", () => {
    autoResizeInput();
    updateSendState();
  });

  els.messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(els.messageInput.value);
    }
  });

  els.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage(els.messageInput.value);
  });

  els.themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  els.langToggleBtn.addEventListener("click", () => {
    state.lang = state.lang === "ar" ? "en" : "ar";
    applyLanguage();
  });

  els.newChatBtn.addEventListener("click", () => {
    els.messagesList.innerHTML = "";
    els.welcomeView.classList.remove("hidden");
    els.compactFilters.classList.add("hidden");
    showToast(t("newChatCleared"));
    els.messageInput.focus();
  });

  // Embed Modal
  els.embedBtn.addEventListener("click", () => {
    updateEmbedSnippet();
    els.embedModal.classList.remove("hidden");
  });

  els.closeModalBtn.addEventListener("click", () => {
    els.embedModal.classList.add("hidden");
  });

  els.embedModal.addEventListener("click", (e) => {
    if (e.target === els.embedModal) {
      els.embedModal.classList.add("hidden");
    }
  });

  els.embedBrandInput.addEventListener("input", updateEmbedSnippet);

  els.colorSwatches.querySelectorAll(".swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.colorSwatches.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      state.embedColor = btn.getAttribute("data-color") || "#1a73e8";
      updateEmbedSnippet();
    });
  });

  els.copyEmbedBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.embedCodePre.textContent);
      showToast(t("copied"));
    } catch {
      showToast(t("copied"));
    }
  });

  els.previewWidgetBtn.addEventListener("click", () => {
    els.embedModal.classList.add("hidden");
    const existing = document.getElementById("google-support-widget-host");
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.src = `/static/widget.js?t=${Date.now()}`;
    script.dataset.apiUrl = `${window.location.origin}/api/chat`;
    script.dataset.brand = els.embedBrandInput.value || t("brandTitle");
    script.dataset.lang = state.lang;
    script.dataset.primaryColor = state.embedColor;
    script.dataset.autoOpen = "true";
    document.body.appendChild(script);
  });

  // Init
  applyTheme();
  applyLanguage();
  checkHealth();
})();

