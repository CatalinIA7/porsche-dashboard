const savingsTarget = 25000;

const savingsInput = document.querySelector("#savings-input");
const updateButton = document.querySelector("#update-button");
const currentSavings = document.querySelector("#current-savings");
const progressPercentage = document.querySelector("#progress-percentage");
const progressBar = document.querySelector("#progress-bar");
const message = document.querySelector("#message");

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