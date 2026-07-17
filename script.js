const savingsTarget = 25000;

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
  incomeMessage: document.querySelector("#income-message")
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

function updateSavings() {
  const savings = Number(elements.savingsInput.value);

  if (!Number.isFinite(savings) || savings < 0) {
    elements.savingsMessage.textContent =
      "Enter a valid savings amount of €0 or more.";
    return;
  }

  localStorage.setItem("porscheSavings", String(savings));
  renderSavings(savings);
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

  renderSavings(savings);
  renderIncome(monthlyIncome, sideIncome);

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
