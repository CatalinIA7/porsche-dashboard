const savingsTarget = 25000;

const savingsInput = document.querySelector("#savings-input");
const updateButton = document.querySelector("#update-button");
const currentSavings = document.querySelector("#current-savings");
const progressPercentage = document.querySelector("#progress-percentage");
const progressBar = document.querySelector("#progress-bar");
const message = document.querySelector("#message");
const monthlyContributionInput =
  document.querySelector("#monthly-contribution");

const calculateButton =
  document.querySelector("#calculate-button");

const monthsRemaining =
  document.querySelector("#months-remaining");

const targetDate =
  document.querySelector("#target-date");

const forecastMessage =
  document.querySelector("#forecast-message");
function formatCurrency(amount) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(amount);
}

function renderSavings(savings) {
  const limitedSavings = Math.min(savings, savingsTarget);
  const percentage = (limitedSavings / savingsTarget) * 100;

  currentSavings.textContent = formatCurrency(savings);
  progressPercentage.textContent = `${percentage.toFixed(1)}%`;
  progressBar.style.width = `${percentage}%`;

  message.textContent =
    savings >= savingsTarget
      ? "Target reached. Review your finances before buying."
      : `${formatCurrency(savingsTarget - savings)} remaining.`;
}

function updateSavings() {
  const savings = Number(savingsInput.value);

  if (!Number.isFinite(savings) || savings < 0) {
    message.textContent = "Enter a valid positive amount.";
    return;
  }

  localStorage.setItem("porscheSavings", savings.toString());
  renderSavings(savings);
  savingsInput.value = "";
}

function loadSavedSavings() {
  const savedSavings = Number(localStorage.getItem("porscheSavings")) || 0;
  renderSavings(savedSavings);
}

updateButton.addEventListener("click", updateSavings);

savingsInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    updateSavings();
  }
});

loadSavedSavings();
function getSavedSavings() {
  return Number(localStorage.getItem("porscheSavings")) || 0;
}

function formatTargetDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function calculateForecast() {
  const currentSavingsAmount = getSavedSavings();
  const monthlyContribution =
    Number(monthlyContributionInput.value);

  if (
    !Number.isFinite(monthlyContribution) ||
    monthlyContribution <= 0
  ) {
    forecastMessage.textContent =
      "Enter a monthly contribution greater than €0.";

    return;
  }

  if (currentSavingsAmount >= savingsTarget) {
    monthsRemaining.textContent = "0 months";
    targetDate.textContent = "Target already reached";
    forecastMessage.textContent =
      "Your Porsche fund has reached its target.";

    return;
  }

  const amountRemaining =
    savingsTarget - currentSavingsAmount;

  const requiredMonths = Math.ceil(
    amountRemaining / monthlyContribution
  );

  const estimatedDate = new Date();

  estimatedDate.setMonth(
    estimatedDate.getMonth() + requiredMonths
  );

  monthsRemaining.textContent =
    `${requiredMonths} month${requiredMonths === 1 ? "" : "s"}`;

  targetDate.textContent =
    formatTargetDate(estimatedDate);

  forecastMessage.textContent =
    `You need approximately ${formatCurrency(
      monthlyContribution
    )} per month for ${requiredMonths} months.`;

  localStorage.setItem(
    "monthlyContribution",
    monthlyContribution.toString()
  );
}

function loadMonthlyContribution() {
  const savedContribution =
    localStorage.getItem("monthlyContribution");

  if (savedContribution) {
    monthlyContributionInput.value =
      savedContribution;

    calculateForecast();
  }
  calculateButton.addEventListener(
  "click",
  calculateForecast
);

monthlyContributionInput.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") {
      calculateForecast();
    }
  }
);

loadSavedSavings();
loadMonthlyContribution();
}