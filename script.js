const savingsTarget = 25000;
const historyStorageKey = "porscheSavingsHistory";

const elements = {
  savingsInput: document.querySelector("#savings-input"),
  updateButton: document.querySelector("#update-button"),
  currentSavings: document.querySelector("#current-savings"),
  progressPercentage: document.querySelector("#progress-percentage"),
  progressBar: document.querySelector("#progress-bar"),
  savingsMessage: document.querySelector("#message"),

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
  incomeMessage: document.querySelector("#income-message"),

  historyChart: document.querySelector("#history-chart"),
  historyList: document.querySelector("#history-list"),
  clearHistoryButton: document.querySelector("#clear-history-button")
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(amount);
}

function readStoredNumber(key) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function readSavingsHistory() {
  try {
    const savedHistory = localStorage.getItem(historyStorageKey);
    if (!savedHistory) {
      return [];
    }

    const parsedHistory = JSON.parse(savedHistory);
    if (!Array.isArray(parsedHistory)) {
      return [];
    }

    return parsedHistory
      .filter(
        (entry) =>
          entry &&
          Number.isFinite(Number(entry.amount)) &&
          Number(entry.amount) >= 0
      )
      .map((entry) => ({
        ...entry,
        amount: Number(entry.amount),
        date: entry.date || new Date().toISOString()
      }))
      .sort((first, second) => new Date(first.date) - new Date(second.date));
  } catch {
    return [];
  }
}

function writeSavingsHistory(history) {
  localStorage.setItem(historyStorageKey, JSON.stringify(history));
}

function renderSavings(savings) {
  const safeSavings = Math.max(0, savings);
  const cappedSavings = Math.min(safeSavings, savingsTarget);
  const percentage = (cappedSavings / savingsTarget) * 100;

  elements.currentSavings.textContent = formatCurrency(safeSavings);
  elements.progressPercentage.textContent = `${percentage.toFixed(1)}%`;
  elements.progressBar.style.width = `${percentage}%`;

  elements.savingsMessage.textContent =
    safeSavings >= savingsTarget
      ? "Target reached. Review your finances before buying."
      : `${formatCurrency(savingsTarget - safeSavings)} remaining.`;
}

function renderHistoryChart(history) {
  const namespace = "http://www.w3.org/2000/svg";
  elements.historyChart.innerHTML = "";

  const width = 420;
  const height = 220;
  const padding = 24;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const safeMaxValue = Math.max(savingsTarget, ...history.map((entry) => entry.amount), 1);

  const baseline = document.createElementNS(namespace, "line");
  baseline.setAttribute("x1", padding);
  baseline.setAttribute("x2", width - padding);
  baseline.setAttribute("y1", height - padding);
  baseline.setAttribute("y2", height - padding);
  baseline.setAttribute("class", "history-grid");
  elements.historyChart.appendChild(baseline);

  const targetLine = document.createElementNS(namespace, "line");
  const targetY = padding + (chartHeight * (savingsTarget / safeMaxValue));
  targetLine.setAttribute("x1", padding);
  targetLine.setAttribute("x2", width - padding);
  targetLine.setAttribute("y1", targetY);
  targetLine.setAttribute("y2", targetY);
  targetLine.setAttribute("class", "history-target");
  elements.historyChart.appendChild(targetLine);

  if (!history.length) {
    return;
  }

  const points = history.map((entry, index) => {
    const x = padding + (chartWidth * index) / Math.max(history.length - 1, 1);
    const y = height - padding - (chartHeight * (entry.amount / safeMaxValue));
    return { x, y };
  });

  const line = document.createElementNS(namespace, "polyline");
  line.setAttribute("points", points.map((point) => `${point.x},${point.y}`).join(" "));
  line.setAttribute("class", "history-line");
  elements.historyChart.appendChild(line);

  points.forEach((point, index) => {
    const entry = history[index];
    const entryDate = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium"
    }).format(new Date(entry.date));
    const circle = document.createElementNS(namespace, "circle");
    circle.setAttribute("cx", point.x);
    circle.setAttribute("cy", point.y);
    circle.setAttribute("r", 5);
    circle.setAttribute("class", "history-point");
    circle.setAttribute("title", `${formatCurrency(entry.amount)} — ${entryDate}`);
    elements.historyChart.appendChild(circle);
  });
}

function renderHistory(history = readSavingsHistory()) {
  if (!history.length) {
    elements.historyChart.innerHTML = "";
    elements.historyList.innerHTML = "<li class=\"history-empty\">No entries yet. Add a new savings value to start your history.</li>";
    return;
  }

  elements.historyList.innerHTML = history
    .map((entry) => {
      const entryDate = new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium"
      }).format(new Date(entry.date));

      return `
        <li class="history-entry">
          <div>
            <p class="history-date">${entryDate}</p>
            <p class="history-amount">${formatCurrency(entry.amount)}</p>
            <p class="history-meta">Last updated • ${entryDate}</p>
          </div>
          <button class="history-delete" type="button" data-entry-id="${entry.id}">Delete</button>
        </li>
      `;
    })
    .join("");

  renderHistoryChart(history);
}

function addHistoryEntry(amount) {
  const history = readSavingsHistory();
  history.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    date: new Date().toISOString(),
    amount: Number(amount)
  });

  writeSavingsHistory(history);
  renderHistory(history);
}

function deleteHistoryEntry(entryId) {
  const history = readSavingsHistory().filter((entry) => entry.id !== entryId);
  writeSavingsHistory(history);
  renderHistory(history);
}

function clearHistory() {
  writeSavingsHistory([]);
  renderHistory([]);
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
  const monthlyContribution = Number(elements.monthlyContributionInput.value);

  if (!Number.isFinite(monthlyContribution) || monthlyContribution <= 0) {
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
  let history = readSavingsHistory();

  if (!history.length && savings > 0) {
    history = [{
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      date: new Date().toISOString(),
      amount: savings
    }];
    writeSavingsHistory(history);
  }

  renderSavings(savings);
  renderIncome(monthlyIncome, sideIncome);
  renderHistory(history);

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
elements.clearHistoryButton.addEventListener("click", clearHistory);

elements.historyList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("button[data-entry-id]");
  if (deleteButton) {
    deleteHistoryEntry(deleteButton.dataset.entryId);
  }
});

elements.savingsInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") updateSavings();
});

elements.monthlyContributionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") calculateForecast();
});

elements.monthlyIncomeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveIncome();
});

elements.sideIncomeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveIncome();
});

loadApp();
