const savingsTarget = 25000;
const historyStorageKey = "porscheSavingsHistory";
const themeStorageKey = "porscheTheme";

const elements = {
  savingsInput: document.querySelector("#savings-input"),
  updateButton: document.querySelector("#update-button"),
  currentSavings: document.querySelector("#current-savings"),
  progressPercentage: document.querySelector("#progress-percentage"),
  themeToggle: document.querySelector("#theme-toggle"),
  progressTrack: document.querySelector("#progress-track"),
  progressBar: document.querySelector("#progress-bar"),
  savingsMessage: document.querySelector("#message"),

  historyChart: document.querySelector("#history-chart"),
  historyList: document.querySelector("#history-list"),
  historyMessage: document.querySelector("#history-message"),
  exportHistoryButton: document.querySelector("#export-history-button"),
  clearHistoryButton: document.querySelector("#clear-history-button"),

  monthlyContributionInput: document.querySelector("#monthly-contribution"),
  calculateButton: document.querySelector("#calculate-button"),
  monthsRemaining: document.querySelector("#months-remaining"),
  targetDate: document.querySelector("#target-date"),
  forecastMessage: document.querySelector("#forecast-message"),

  monthlyIncomeInput: document.querySelector("#monthly-income-input"),
  sideIncomeInput: document.querySelector("#side-income-input"),
  monthlyIncomeDisplay: document.querySelector("#monthly-income-display"),
  sideIncomeDisplay: document.querySelector("#side-income-display"),
  totalIncomeDisplay: document.querySelector("#total-income-display"),
  annualIncomeDisplay: document.querySelector("#annual-income-display"),
  saveIncomeButton: document.querySelector("#save-income-button"),
  incomeMessage: document.querySelector("#income-message")
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(amount);
}

function formatHistoryDate(dateString) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateString));
}

function formatChartDate(dateString) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short"
  }).format(new Date(dateString));
}

function readStoredNumber(key) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function readSavingsHistory() {
  try {
    const storedValue = localStorage.getItem(historyStorageKey);
    if (!storedValue) return [];

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue
      .filter((entry) => {
        return (
          entry &&
          Number.isFinite(Number(entry.amount)) &&
          Number(entry.amount) >= 0 &&
          !Number.isNaN(new Date(entry.date).getTime())
        );
      })
      .map((entry) => ({
        id: String(entry.id || crypto.randomUUID()),
        date: entry.date,
        amount: Number(entry.amount)
      }))
      .sort((first, second) => {
        return new Date(first.date) - new Date(second.date);
      });
  } catch (error) {
    console.error("Could not read savings history:", error);
    return [];
  }
}

function writeSavingsHistory(history) {
  localStorage.setItem(historyStorageKey, JSON.stringify(history));
}

function getStoredTheme() {
  return localStorage.getItem(themeStorageKey) || "dark";
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem(themeStorageKey, theme);

  if (elements.themeToggle) {
    const isLight = theme === "light";
    elements.themeToggle.setAttribute("aria-pressed", String(isLight));
    elements.themeToggle.querySelector(".theme-toggle__icon").textContent = isLight ? "🌙" : "☀️";
    elements.themeToggle.querySelector(".theme-toggle__label").textContent = isLight ? "Dark mode" : "Light mode";
  }
}

function toggleTheme() {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  applyTheme(nextTheme);
}

function renderSavings(savings) {
  const safeSavings = Math.max(0, savings);
  const cappedSavings = Math.min(safeSavings, savingsTarget);
  const percentage = (cappedSavings / savingsTarget) * 100;

  elements.currentSavings.textContent = formatCurrency(safeSavings);
  elements.progressPercentage.textContent = `${percentage.toFixed(1)}%`;
  elements.progressBar.style.width = `${percentage}%`;
  elements.progressTrack.setAttribute(
    "aria-valuenow",
    percentage.toFixed(1)
  );

  elements.savingsMessage.textContent =
    safeSavings >= savingsTarget
      ? "Target reached. Review your finances before buying."
      : `${formatCurrency(savingsTarget - safeSavings)} remaining.`;
}

function createSvgElement(name, attributes = {}) {
  const namespace = "http://www.w3.org/2000/svg";
  const element = document.createElementNS(namespace, name);

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, String(value));
  });

  return element;
}

function renderHistoryChart(history) {
  const width = 720;
  const height = 300;
  const padding = {
    top: 30,
    right: 34,
    bottom: 48,
    left: 70
  };

  elements.historyChart.innerHTML = "";

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maximumAmount = Math.max(
    savingsTarget,
    ...history.map((entry) => entry.amount),
    1
  );

  const valueToY = (value) => {
    return (
      padding.top +
      chartHeight -
      (value / maximumAmount) * chartHeight
    );
  };

  const indexToX = (index) => {
    if (history.length <= 1) {
      return padding.left + chartWidth / 2;
    }

    return (
      padding.left +
      (index / (history.length - 1)) * chartWidth
    );
  };

  const gridSteps = 4;

  for (let step = 0; step <= gridSteps; step += 1) {
    const value = (maximumAmount / gridSteps) * step;
    const y = valueToY(value);

    const gridLine = createSvgElement("line", {
      x1: padding.left,
      x2: width - padding.right,
      y1: y,
      y2: y,
      class: "chart-grid"
    });

    const label = createSvgElement("text", {
      x: padding.left - 12,
      y: y + 4,
      "text-anchor": "end",
      class: "chart-axis-label"
    });

    label.textContent = formatCurrency(value);
    elements.historyChart.append(gridLine, label);
  }

  const targetY = valueToY(savingsTarget);
  const targetLine = createSvgElement("line", {
    x1: padding.left,
    x2: width - padding.right,
    y1: targetY,
    y2: targetY,
    class: "chart-target"
  });

  const targetLabel = createSvgElement("text", {
    x: width - padding.right,
    y: Math.max(targetY - 8, 16),
    "text-anchor": "end",
    class: "chart-target-label"
  });

  targetLabel.textContent = "€25,000 target";
  elements.historyChart.append(targetLine, targetLabel);

  if (!history.length) return;

  const points = history.map((entry, index) => ({
    x: indexToX(index),
    y: valueToY(entry.amount),
    entry
  }));

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = [
    `${points[0].x},${height - padding.bottom}`,
    linePoints,
    `${points[points.length - 1].x},${height - padding.bottom}`
  ].join(" ");

  const area = createSvgElement("polygon", {
    points: areaPoints,
    class: "chart-area"
  });

  const line = createSvgElement("polyline", {
    points: linePoints,
    class: "chart-line"
  });

  elements.historyChart.append(area, line);

  points.forEach((point, index) => {
    const circle = createSvgElement("circle", {
      cx: point.x,
      cy: point.y,
      r: 6,
      class: "chart-point",
      tabindex: 0,
      style: `--point-index: ${index}`,
      "aria-label": `${formatCurrency(point.entry.amount)} on ${formatHistoryDate(point.entry.date)}`
    });

    const tooltip = createSvgElement("title");
    tooltip.textContent =
      `${formatCurrency(point.entry.amount)} — ` +
      formatHistoryDate(point.entry.date);

    circle.appendChild(tooltip);
    elements.historyChart.appendChild(circle);

    const shouldShowDate =
      history.length <= 8 ||
      index === 0 ||
      index === history.length - 1 ||
      index % Math.ceil(history.length / 6) === 0;

    if (shouldShowDate) {
      const dateLabel = createSvgElement("text", {
        x: point.x,
        y: height - 20,
        class: "chart-date-label"
      });

      dateLabel.textContent = formatChartDate(point.entry.date);
      elements.historyChart.appendChild(dateLabel);
    }
  });
}

function renderHistory(history = readSavingsHistory()) {
  renderHistoryChart(history);

  if (!history.length) {
    elements.historyList.innerHTML = `
      <li class="history-empty">
        No entries yet. Update your savings to begin the chart.
      </li>
    `;
    elements.historyMessage.textContent = "";
    return;
  }

  elements.historyList.innerHTML = history
    .slice()
    .reverse()
    .map((entry, reversedIndex, reversedHistory) => {
      const originalIndex = history.length - 1 - reversedIndex;
      const previousEntry = history[originalIndex - 1];
      const change = previousEntry
        ? entry.amount - previousEntry.amount
        : null;

      let changeText = "First recorded entry";

      if (change !== null) {
        const sign = change > 0 ? "+" : "";
        changeText = `${sign}${formatCurrency(change)} since previous entry`;
      }

      return `
        <li class="history-entry">
          <div>
            <p class="history-date">${formatHistoryDate(entry.date)}</p>
            <p class="history-amount">${formatCurrency(entry.amount)}</p>
          </div>

          <div class="history-actions">
            <p class="history-change">${changeText}</p>
            <button
              class="history-delete"
              type="button"
              data-entry-id="${entry.id}"
              aria-label="Delete savings entry from ${formatHistoryDate(entry.date)}"
            >
              Delete
            </button>
          </div>
        </li>
      `;
    })
    .join("");

  elements.historyMessage.textContent =
    `${history.length} saved entr${history.length === 1 ? "y" : "ies"}.`;
}

function addHistoryEntry(amount) {
  const history = readSavingsHistory();

  history.push({
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    amount: Number(amount)
  });

  writeSavingsHistory(history);
  renderHistory(history);
}

function deleteHistoryEntry(entryId) {
  const history = readSavingsHistory().filter(
    (entry) => entry.id !== entryId
  );

  writeSavingsHistory(history);
  renderHistory(history);
}

function exportHistory() {
  const history = readSavingsHistory();

  if (!history.length) {
    elements.historyMessage.textContent = "There are no entries to export.";
    return;
  }

  const rows = history.map((entry) => {
    const date = new Date(entry.date).toISOString();
    return [date, entry.amount].join(",");
  });

  const csvContent = ["date,amount", ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "porsche-savings-history.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  elements.historyMessage.textContent = "Savings history exported as CSV.";
}

function clearHistory() {
  const history = readSavingsHistory();

  if (!history.length) {
    elements.historyMessage.textContent = "There are no entries to delete.";
    return;
  }

  const confirmed = window.confirm(
    "Delete all savings history entries? This cannot be undone."
  );

  if (!confirmed) return;

  writeSavingsHistory([]);
  renderHistory([]);
  elements.historyMessage.textContent = "Savings history deleted.";
}

function updateSavings() {
  const savings = Number(elements.savingsInput.value);

  if (!Number.isFinite(savings) || savings < 0) {
    elements.savingsMessage.textContent =
      "Enter a valid savings amount of €0 or more.";
    return;
  }

  localStorage.setItem("porscheSavings", String(savings));
  renderSavings(savings);
  addHistoryEntry(savings);
  calculateForecast();
  elements.savingsInput.value = "";
}

function formatTargetDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function calculateForecast() {
  const currentSavings = readStoredNumber("porscheSavings");
  const monthlyContribution = Number(
    elements.monthlyContributionInput.value
  );

  if (
    !Number.isFinite(monthlyContribution) ||
    monthlyContribution <= 0
  ) {
    elements.monthsRemaining.textContent = "—";
    elements.targetDate.textContent = "—";
    elements.forecastMessage.textContent =
      "Enter a monthly contribution greater than €0.";
    return;
  }

  localStorage.setItem(
    "monthlyContribution",
    String(monthlyContribution)
  );

  if (currentSavings >= savingsTarget) {
    elements.monthsRemaining.textContent = "0 months";
    elements.targetDate.textContent = "Target already reached";
    elements.forecastMessage.textContent =
      "Your Porsche fund has reached its target.";
    return;
  }

  const amountRemaining = savingsTarget - currentSavings;
  const requiredMonths = Math.ceil(
    amountRemaining / monthlyContribution
  );

  const estimatedDate = new Date();
  estimatedDate.setMonth(
    estimatedDate.getMonth() + requiredMonths
  );

  elements.monthsRemaining.textContent =
    `${requiredMonths} month${requiredMonths === 1 ? "" : "s"}`;

  elements.targetDate.textContent =
    formatTargetDate(estimatedDate);

  elements.forecastMessage.textContent =
    `${formatCurrency(monthlyContribution)} per month for approximately ` +
    `${requiredMonths} month${requiredMonths === 1 ? "" : "s"}.`;
}

function renderIncome(monthlyIncome, sideIncome) {
  const totalMonthlyIncome = monthlyIncome + sideIncome;
  const annualIncome = totalMonthlyIncome * 12;

  elements.monthlyIncomeDisplay.textContent =
    formatCurrency(monthlyIncome);

  elements.sideIncomeDisplay.textContent =
    formatCurrency(sideIncome);

  elements.totalIncomeDisplay.textContent =
    formatCurrency(totalMonthlyIncome);

  elements.annualIncomeDisplay.textContent =
    formatCurrency(annualIncome);
}

function saveIncome() {
  const monthlyIncome = Number(elements.monthlyIncomeInput.value);
  const sideIncome = Number(elements.sideIncomeInput.value);

  if (
    !Number.isFinite(monthlyIncome) ||
    !Number.isFinite(sideIncome) ||
    monthlyIncome < 0 ||
    sideIncome < 0
  ) {
    elements.incomeMessage.textContent =
      "Enter valid income amounts of €0 or more.";
    return;
  }

  localStorage.setItem("monthlyIncome", String(monthlyIncome));
  localStorage.setItem("sideIncome", String(sideIncome));

  renderIncome(monthlyIncome, sideIncome);
  elements.incomeMessage.textContent =
    "Income information saved successfully.";
}

function loadApp() {
  const savings = readStoredNumber("porscheSavings");
  const contribution = readStoredNumber("monthlyContribution");
  const monthlyIncome = readStoredNumber("monthlyIncome");
  const sideIncome = readStoredNumber("sideIncome");
  const storedTheme = getStoredTheme();

  applyTheme(storedTheme);
  renderSavings(savings);
  renderIncome(monthlyIncome, sideIncome);
  renderHistory();

  elements.monthlyIncomeInput.value = monthlyIncome || "";
  elements.sideIncomeInput.value = sideIncome || "";

  if (contribution > 0) {
    elements.monthlyContributionInput.value = contribution;
    calculateForecast();
  }
}

elements.updateButton.addEventListener("click", updateSavings);
elements.calculateButton.addEventListener("click", calculateForecast);
elements.saveIncomeButton.addEventListener("click", saveIncome);
elements.exportHistoryButton.addEventListener("click", exportHistory);
elements.clearHistoryButton.addEventListener("click", clearHistory);

if (elements.themeToggle) {
  elements.themeToggle.addEventListener("click", toggleTheme);
}

elements.historyList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(
    "button[data-entry-id]"
  );

  if (deleteButton) {
    deleteHistoryEntry(deleteButton.dataset.entryId);
  }
});

elements.savingsInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") updateSavings();
});

elements.monthlyContributionInput.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") calculateForecast();
  }
);

elements.monthlyIncomeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveIncome();
});

elements.sideIncomeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveIncome();
});

loadApp();
