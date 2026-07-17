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
  const monthlyIncomeInput =
  document.querySelector("#monthly-income-input");

const sideIncomeInput =
  document.querySelector("#side-income-input");

const monthlyIncomeDisplay =
  document.querySelector("#monthly-income-display");

const sideIncomeDisplay =
  document.querySelector("#side-income-display");

const totalIncomeDisplay =
  document.querySelector("#total-income-display");

const annualIncomeDisplay =
  document.querySelector("#annual-income-display");

const saveIncomeButton =
  document.querySelector("#save-income-button");

const incomeMessage =
  document.querySelector("#income-message");
  function renderIncome(monthlyIncome, sideIncome) {
  const totalMonthlyIncome = monthlyIncome + sideIncome;
  const annualIncome = totalMonthlyIncome * 12;

  monthlyIncomeDisplay.textContent =
    formatCurrency(monthlyIncome);

  sideIncomeDisplay.textContent =
    formatCurrency(sideIncome);

  totalIncomeDisplay.textContent =
    formatCurrency(totalMonthlyIncome);

  annualIncomeDisplay.textContent =
    formatCurrency(annualIncome);
}

function saveIncome() {
  const monthlyIncome = Number(monthlyIncomeInput.value);
  const sideIncome = Number(sideIncomeInput.value);

  if (
    !Number.isFinite(monthlyIncome) ||
    !Number.isFinite(sideIncome) ||
    monthlyIncome < 0 ||
    sideIncome < 0
  ) {
    incomeMessage.textContent =
      "Enter valid income amounts of €0 or more.";

    return;
  }

  localStorage.setItem(
    "monthlyIncome",
    monthlyIncome.toString()
  );

  localStorage.setItem(
    "sideIncome",
    sideIncome.toString()
  );

  renderIncome(monthlyIncome, sideIncome);

  incomeMessage.textContent =
    "Income information saved successfully.";
}

function loadIncome() {
  const monthlyIncome =
    Number(localStorage.getItem("monthlyIncome")) || 0;

  const sideIncome =
    Number(localStorage.getItem("sideIncome")) || 0;

  monthlyIncomeInput.value =
    monthlyIncome || "";

  sideIncomeInput.value =
    sideIncome || "";

  renderIncome(monthlyIncome, sideIncome);
}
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
saveIncomeButton.addEventListener(
  "click",
  saveIncome
);

monthlyIncomeInput.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") {
      saveIncome();
    }
  }
);

sideIncomeInput.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") {
      saveIncome();
    }
  }
);
loadSavedSavings();
loadMonthlyContribution();
loadIncome();

}