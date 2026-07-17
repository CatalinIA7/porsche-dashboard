(() => {
  "use strict";

  const KEYS = {
    history: "porscheSavingsHistory",
    savings: "porscheSavings",
    income: "porscheMonthlyIncome",
    sideIncome: "porscheSideIncome",
    contribution: "porscheMonthlyContribution",
    goal: "porscheSavingsGoal",
    theme: "porscheTheme"
  };

  const DEFAULT_GOAL = 25000;
  const money = new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  });
  const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const state = {
    history: loadHistory(),
    goal: readNumber(KEYS.goal, DEFAULT_GOAL),
    income: readNumber(KEYS.income, 0),
    sideIncome: readNumber(KEYS.sideIncome, 0),
    contribution: readNumber(KEYS.contribution, 0),
    range: "all"
  };

  function readNumber(key, fallback = 0) {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  }

  function normalizeEntry(entry, index) {
    const amount = Number(entry.amount ?? entry.savings ?? entry.value ?? 0);
    const rawDate = entry.date ?? entry.timestamp ?? new Date().toISOString();
    const date = new Date(rawDate);
    return {
      id: String(entry.id ?? `${date.getTime()}-${index}`),
      amount: Number.isFinite(amount) ? Math.max(0, amount) : 0,
      date: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
    };
  }

  function loadHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEYS.history) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeEntry).sort((a, b) => new Date(a.date) - new Date(b.date));
    } catch {
      return [];
    }
  }

  function saveHistory() {
    localStorage.setItem(KEYS.history, JSON.stringify(state.history));
    localStorage.setItem(KEYS.savings, String(currentSavings()));
  }

  function currentSavings() {
    if (state.history.length) return state.history[state.history.length - 1].amount;
    return readNumber(KEYS.savings, 0);
  }

  function setText(selector, text) {
    const element = $(selector);
    if (element) element.textContent = text;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function render() {
    renderMetrics();
    renderChart();
    renderHistory();
    renderInsights();
    populateSettings();
  }

  function renderMetrics() {
    const savings = currentSavings();
    const totalIncome = state.income + state.sideIncome;
    const progress = state.goal > 0 ? clamp((savings / state.goal) * 100, 0, 100) : 0;
    const remaining = Math.max(state.goal - savings, 0);

    setText("#current-savings", money.format(savings));
    setText("#goal-remaining", remaining ? `${money.format(remaining)} remaining` : "Goal reached");
    setText("#progress-percentage", `${progress.toFixed(1)}%`);
    setText("#monthly-income-display", money.format(totalIncome));
    setText("#annual-income-display", `${money.format(totalIncome * 12)} yearly`);
    setText("#monthly-contribution-display", money.format(state.contribution));
    setText("#savings-rate-display", totalIncome ? `${((state.contribution / totalIncome) * 100).toFixed(1)}% savings rate` : "0% savings rate");
    setText("#sidebar-goal-value", money.format(state.goal));
    setText("#sidebar-progress-copy", `${progress.toFixed(1)}% funded`);

    $("#progress-bar").style.width = `${progress}%`;
    $("#sidebar-progress").style.width = `${progress}%`;

    const previous = state.history.at(-2)?.amount ?? savings;
    const change = savings - previous;
    setText("#fund-change-pill", change > 0 ? `+${money.format(change)} latest` : change < 0 ? `${money.format(change)} latest` : "No change yet");

    if (state.contribution > 0 && remaining > 0) {
      const months = Math.ceil(remaining / state.contribution);
      const target = new Date();
      target.setMonth(target.getMonth() + months);
      setText("#target-date", monthYear.format(target));
      setText("#months-remaining", `${months} month${months === 1 ? "" : "s"} remaining`);
    } else if (remaining === 0) {
      setText("#target-date", "Goal reached");
      setText("#months-remaining", "Time to choose the car");
    } else {
      setText("#target-date", "—");
      setText("#months-remaining", "Add a contribution");
    }
  }

  function filteredHistory() {
    if (state.range === "all") return state.history;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(state.range));
    return state.history.filter((entry) => new Date(entry.date) >= cutoff);
  }

  function forecastPoints(history) {
    if (!history.length || state.contribution <= 0) return [];
    const last = history.at(-1);
    const points = [];
    for (let month = 1; month <= 6; month += 1) {
      const date = new Date(last.date);
      date.setMonth(date.getMonth() + month);
      points.push({
        id: `forecast-${month}`,
        amount: Math.min(last.amount + state.contribution * month, state.goal),
        date: date.toISOString(),
        forecast: true
      });
      if (points.at(-1).amount >= state.goal) break;
    }
    return points;
  }

  function renderChart() {
    const svg = $("#history-chart");
    const empty = $("#chart-empty");
    const wrap = $("#chart-wrap");
    const history = filteredHistory();

    if (!history.length) {
      svg.innerHTML = "";
      empty.hidden = false;
      wrap.hidden = true;
      return;
    }

    empty.hidden = true;
    wrap.hidden = false;

    const forecast = forecastPoints(history);
    const allPoints = [...history, ...forecast];
    const width = 900;
    const height = 400;
    const pad = { top: 38, right: 30, bottom: 48, left: 70 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxValue = Math.max(state.goal, ...allPoints.map((p) => p.amount), 1000);
    const roundedMax = Math.ceil(maxValue / 5000) * 5000;
    const minDate = new Date(allPoints[0].date).getTime();
    let maxDate = new Date(allPoints.at(-1).date).getTime();
    if (maxDate === minDate) maxDate += 86400000;

    const x = (date) => pad.left + ((new Date(date).getTime() - minDate) / (maxDate - minDate)) * plotW;
    const y = (value) => pad.top + plotH - (value / roundedMax) * plotH;
    const linePath = (points) => points.map((p, i) => `${i ? "L" : "M"} ${x(p.date).toFixed(2)} ${y(p.amount).toFixed(2)}`).join(" ");

    const yTicks = Array.from({ length: 5 }, (_, index) => roundedMax * (index / 4));
    const xTickIndexes = [...new Set([0, Math.floor((allPoints.length - 1) / 2), allPoints.length - 1])];

    let markup = `
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9ff3d" stop-opacity=".34"/>
          <stop offset="100%" stop-color="#c9ff3d" stop-opacity="0"/>
        </linearGradient>
        <filter id="pointGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>`;

    yTicks.forEach((tick) => {
      const tickY = y(tick);
      markup += `
        <line x1="${pad.left}" y1="${tickY}" x2="${width - pad.right}" y2="${tickY}" stroke="var(--line)" stroke-width="1"/>
        <text x="${pad.left - 14}" y="${tickY + 4}" text-anchor="end" fill="var(--muted)" font-size="11">${escapeHtml(compactMoney(tick))}</text>`;
    });

    xTickIndexes.forEach((index) => {
      const point = allPoints[index];
      markup += `<text x="${x(point.date)}" y="${height - 14}" text-anchor="${index === 0 ? "start" : index === allPoints.length - 1 ? "end" : "middle"}" fill="var(--muted)" font-size="11">${escapeHtml(shortDate.format(new Date(point.date)))}</text>`;
    });

    const goalY = y(state.goal);
    markup += `
      <line x1="${pad.left}" y1="${goalY}" x2="${width - pad.right}" y2="${goalY}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 7" opacity=".65"/>
      <text x="${width - pad.right}" y="${Math.max(goalY - 10, 15)}" text-anchor="end" fill="var(--muted)" font-size="11">Goal ${escapeHtml(money.format(state.goal))}</text>`;

    if (history.length > 1) {
      const area = `${linePath(history)} L ${x(history.at(-1).date)} ${pad.top + plotH} L ${x(history[0].date)} ${pad.top + plotH} Z`;
      markup += `<path d="${area}" fill="url(#areaGradient)"/>`;
    }

    markup += `<path d="${linePath(history)}" fill="none" stroke="#c9ff3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

    if (forecast.length) {
      const forecastPath = linePath([history.at(-1), ...forecast]);
      markup += `<path d="${forecastPath}" fill="none" stroke="var(--muted)" stroke-width="3" stroke-dasharray="8 9" stroke-linecap="round"/>`;
    }

    allPoints.forEach((point, index) => {
      const isActual = !point.forecast;
      markup += `
        <g class="chart-point" tabindex="0" role="button"
           data-index="${index}"
           data-amount="${point.amount}"
           data-date="${escapeHtml(point.date)}"
           data-forecast="${point.forecast ? "true" : "false"}"
           transform="translate(${x(point.date)} ${y(point.amount)})">
          <circle r="${isActual ? 10 : 8}" fill="transparent"/>
          <circle r="${isActual ? 5.5 : 4.5}" fill="${isActual ? "#c9ff3d" : "var(--surface)"}" stroke="${isActual ? "var(--accent-deep)" : "var(--muted)"}" stroke-width="2" ${index === history.length - 1 ? 'filter="url(#pointGlow)"' : ""}/>
        </g>`;
    });

    svg.innerHTML = markup;
    bindChartPoints(allPoints);
  }

  function compactMoney(value) {
    if (value >= 1000) return `€${(value / 1000).toFixed(value % 1000 ? 1 : 0)}k`;
    return `€${Math.round(value)}`;
  }

  function bindChartPoints(points) {
    const tooltip = $("#chart-tooltip");
    const wrap = $("#chart-wrap");

    $$(".chart-point").forEach((pointElement) => {
      const show = () => {
        const index = Number(pointElement.dataset.index);
        const point = points[index];
        const previous = index > 0 ? points[index - 1].amount : point.amount;
        const change = point.amount - previous;
        const box = pointElement.getBoundingClientRect();
        const wrapBox = wrap.getBoundingClientRect();

        tooltip.innerHTML = `
          <span>${escapeHtml(fullDate.format(new Date(point.date)))}${point.forecast ? " · Forecast" : ""}</span>
          <strong>${escapeHtml(money.format(point.amount))}</strong>
          <span>${change > 0 ? `+${escapeHtml(money.format(change))} from previous` : index ? `${escapeHtml(money.format(change))} from previous` : "First update"}</span>`;
        tooltip.hidden = false;
        tooltip.style.left = `${box.left - wrapBox.left + box.width / 2}px`;
        tooltip.style.top = `${box.top - wrapBox.top + box.height / 2}px`;
      };
      const hide = () => { tooltip.hidden = true; };
      pointElement.addEventListener("mouseenter", show);
      pointElement.addEventListener("mouseleave", hide);
      pointElement.addEventListener("focus", show);
      pointElement.addEventListener("blur", hide);
    });
  }

  function renderHistory() {
    const list = $("#history-list");
    const empty = $("#history-empty");
    list.innerHTML = "";

    if (!state.history.length) {
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    [...state.history].reverse().slice(0, 8).forEach((entry) => {
      const index = state.history.findIndex((item) => item.id === entry.id);
      const previous = index > 0 ? state.history[index - 1].amount : entry.amount;
      const change = entry.amount - previous;
      const date = new Date(entry.date);
      const row = document.createElement("div");
      row.className = "history-row";
      row.innerHTML = `
        <div class="history-date-box"><strong>${date.getDate()}</strong><span>${shortDate.format(date).split(" ")[1]}</span></div>
        <div class="history-main"><strong>${escapeHtml(money.format(entry.amount))}</strong><span>${escapeHtml(fullDate.format(date))}</span></div>
        <span class="change-positive">${change > 0 ? "+" : ""}${escapeHtml(money.format(change))}</span>
        <div class="row-actions">
          <button class="icon-button edit-entry" type="button" data-id="${escapeHtml(entry.id)}" aria-label="Edit entry">✎</button>
          <button class="icon-button delete-entry" type="button" data-id="${escapeHtml(entry.id)}" aria-label="Delete entry">×</button>
        </div>`;
      list.appendChild(row);
    });

    $$(".edit-entry").forEach((button) => button.addEventListener("click", () => openEditDialog(button.dataset.id)));
    $$(".delete-entry").forEach((button) => button.addEventListener("click", () => deleteEntry(button.dataset.id)));
  }

  function renderInsights() {
    const savings = currentSavings();
    const milestones = [1000, 2500, 5000, 10000, 15000, 20000, state.goal]
      .filter((value, index, values) => value <= state.goal && values.indexOf(value) === index)
      .sort((a, b) => a - b);
    const next = milestones.find((value) => value > savings) ?? state.goal;
    const previousMilestone = [...milestones].reverse().find((value) => value <= savings) ?? 0;
    const sectionProgress = next === previousMilestone ? 100 : clamp(((savings - previousMilestone) / (next - previousMilestone)) * 100, 0, 100);

    setText("#next-milestone-value", money.format(next));
    setText("#next-milestone-percent", `${sectionProgress.toFixed(0)}%`);
    setText("#milestone-copy", savings >= state.goal ? "You reached the Porsche goal." : `${money.format(Math.max(next - savings, 0))} until your next milestone.`);
    $("#milestone-ring").style.strokeDashoffset = String(402 - 402 * (sectionProgress / 100));

    const changes = state.history.slice(1).map((entry, index) => entry.amount - state.history[index].amount);
    const positiveChanges = changes.filter((change) => change > 0);
    const average = positiveChanges.length ? positiveChanges.reduce((sum, value) => sum + value, 0) / positiveChanges.length : 0;
    const best = positiveChanges.length ? Math.max(...positiveChanges) : 0;

    setText("#average-increase", money.format(average));
    setText("#best-increase", money.format(best));
    setText("#total-updates", String(state.history.length));

    if (state.contribution > 0) {
      const pace = state.contribution >= 1000 ? "Aggressive" : state.contribution >= 500 ? "Strong" : "Steady";
      setText("#goal-pace", pace);
    } else {
      setText("#goal-pace", "Not set");
    }
  }

  function populateSettings() {
    $("#goal-input").value = state.goal;
    $("#monthly-income-input").value = state.income || "";
    $("#side-income-input").value = state.sideIncome || "";
    $("#monthly-contribution").value = state.contribution || "";
  }

  function openNewDialog() {
    $("#dialog-title").textContent = "Add progress";
    $("#editing-entry-id").value = "";
    $("#savings-input").value = currentSavings() || "";
    $("#entry-date-input").value = new Date().toISOString().slice(0, 10);
    $("#entry-message").textContent = "";
    $("#entry-dialog").showModal();
  }

  function openEditDialog(id) {
    const entry = state.history.find((item) => item.id === id);
    if (!entry) return;
    $("#dialog-title").textContent = "Edit update";
    $("#editing-entry-id").value = id;
    $("#savings-input").value = entry.amount;
    $("#entry-date-input").value = entry.date.slice(0, 10);
    $("#entry-message").textContent = "";
    $("#entry-dialog").showModal();
  }

  function closeDialog() {
    $("#entry-dialog").close();
  }

  function saveEntry(event) {
    event.preventDefault();
    const amount = Number($("#savings-input").value);
    const dateValue = $("#entry-date-input").value;
    const editingId = $("#editing-entry-id").value;

    if (!Number.isFinite(amount) || amount < 0 || !dateValue) {
      $("#entry-message").textContent = "Enter a valid amount and date.";
      return;
    }

    const isoDate = new Date(`${dateValue}T12:00:00`).toISOString();
    if (editingId) {
      const entry = state.history.find((item) => item.id === editingId);
      if (entry) {
        entry.amount = amount;
        entry.date = isoDate;
      }
    } else {
      state.history.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        amount,
        date: isoDate
      });
    }

    state.history.sort((a, b) => new Date(a.date) - new Date(b.date));
    saveHistory();
    closeDialog();
    render();
  }

  function deleteEntry(id) {
    const entry = state.history.find((item) => item.id === id);
    if (!entry || !confirm(`Delete the ${money.format(entry.amount)} update?`)) return;
    state.history = state.history.filter((item) => item.id !== id);
    saveHistory();
    render();
  }

  function clearHistory() {
    if (!state.history.length || !confirm("Delete all savings history? This cannot be undone.")) return;
    state.history = [];
    saveHistory();
    render();
  }

  function saveSettings(event) {
    event.preventDefault();
    state.goal = Math.max(Number($("#goal-input").value) || DEFAULT_GOAL, 1);
    state.income = Math.max(Number($("#monthly-income-input").value) || 0, 0);
    state.sideIncome = Math.max(Number($("#side-income-input").value) || 0, 0);
    state.contribution = Math.max(Number($("#monthly-contribution").value) || 0, 0);

    localStorage.setItem(KEYS.goal, String(state.goal));
    localStorage.setItem(KEYS.income, String(state.income));
    localStorage.setItem(KEYS.sideIncome, String(state.sideIncome));
    localStorage.setItem(KEYS.contribution, String(state.contribution));

    $("#settings-message").textContent = "Settings saved.";
    render();
    window.setTimeout(() => { $("#settings-message").textContent = ""; }, 1800);
  }

  function exportCsv() {
    if (!state.history.length) {
      alert("Add at least one savings update before exporting.");
      return;
    }
    const rows = [["Date", "Savings (EUR)", "Change (EUR)"]];
    state.history.forEach((entry, index) => {
      const previous = index > 0 ? state.history[index - 1].amount : entry.amount;
      rows.push([entry.date.slice(0, 10), entry.amount, entry.amount - previous]);
    });
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `porsche-savings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(value) {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(KEYS.theme, theme);
    setText("#theme-icon", theme === "dark" ? "☀" : "☾");
    setText("#theme-label", theme === "dark" ? "Light mode" : "Dark mode");
  }

  function toggleTheme() {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  }

  function bindEvents() {
    $("#open-entry-dialog").addEventListener("click", openNewDialog);
    $("#empty-add-button").addEventListener("click", openNewDialog);
    $("#close-entry-dialog").addEventListener("click", closeDialog);
    $("#cancel-entry-button").addEventListener("click", closeDialog);
    $("#entry-form").addEventListener("submit", saveEntry);
    $("#settings-form").addEventListener("submit", saveSettings);
    $("#clear-history-button").addEventListener("click", clearHistory);
    $("#export-button").addEventListener("click", exportCsv);
    $("#theme-toggle").addEventListener("click", toggleTheme);

    $$(".range-button").forEach((button) => {
      button.addEventListener("click", () => {
        state.range = button.dataset.range;
        $$(".range-button").forEach((item) => item.classList.toggle("active", item === button));
        renderChart();
      });
    });

    $$(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        $$(".nav-link").forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
      });
    });

    window.addEventListener("resize", () => {
      $("#chart-tooltip").hidden = true;
    });
  }

  const storedTheme = localStorage.getItem(KEYS.theme);
  const initialTheme = storedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initialTheme);
  bindEvents();
  render();
})();
