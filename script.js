<<<<<<< HEAD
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
=======
(() => {
"use strict";

const STORAGE_KEY = "goalPilotGoalsV4";
const THEME_KEY = "goalPilotTheme";
const LEGACY_HISTORY_KEY = "porscheSavingsHistory";
const LEGACY_GOAL_KEY = "porscheSavingsGoal";
const LEGACY_CONTRIBUTION_KEY = "porscheMonthlyContribution";

const icons = {vehicle:"🏎️",travel:"✈️",home:"🏠",technology:"💻",education:"🎓",emergency:"🛟",personal:"⭐"};
const categoryNames = {vehicle:"Vehicle",travel:"Travel",home:"Home",technology:"Technology",education:"Education",emergency:"Emergency fund",personal:"Personal"};
const colors = {lime:"#c9ff3d",blue:"#65a8ff",violet:"#a98bff",orange:"#ffad5c",pink:"#ff84b8"};
const money = new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0});
const compactDate = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short"});
const fullDate = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"});
const monthYear = new Intl.DateTimeFormat("en-GB",{month:"short",year:"numeric"});
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const escapeHtml = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");

let goals = loadGoals();
let selectedGoalId = goals[0]?.id || null;
let filter = "all";

function normalizeGoal(goal,index=0){
  const history = Array.isArray(goal.history) ? goal.history.map((e,i)=>({
    id:String(e.id||`${Date.now()}-${index}-${i}`),
    amount:Math.max(0,Number(e.amount??e.savings??0)||0),
    date:new Date(e.date||Date.now()).toISOString()
  })).sort((a,b)=>new Date(a.date)-new Date(b.date)) : [];
  return {
    id:String(goal.id||uid()),
    name:String(goal.name||`Goal ${index+1}`),
    target:Math.max(1,Number(goal.target)||1000),
    contribution:Math.max(0,Number(goal.contribution)||0),
    category:icons[goal.category]?goal.category:"personal",
    color:colors[goal.color]?goal.color:"lime",
    createdAt:goal.createdAt||new Date().toISOString(),
    history
  };
}

function migrateLegacy(){
  try{
    const raw=JSON.parse(localStorage.getItem(LEGACY_HISTORY_KEY)||"[]");
    if(!Array.isArray(raw)||!raw.length) return [];
    return [normalizeGoal({
      name:"Porsche",
      target:Number(localStorage.getItem(LEGACY_GOAL_KEY))||25000,
      contribution:Number(localStorage.getItem(LEGACY_CONTRIBUTION_KEY))||0,
      category:"vehicle",color:"lime",history:raw
    })];
  }catch{return []}
}

function loadGoals(){
  try{
    const parsed=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
    if(Array.isArray(parsed)) return parsed.map(normalizeGoal);
  }catch{}
  const migrated=migrateLegacy();
  if(migrated.length) localStorage.setItem(STORAGE_KEY,JSON.stringify(migrated));
  return migrated;
}
function saveGoals(){localStorage.setItem(STORAGE_KEY,JSON.stringify(goals))}
function current(goal){return goal?.history.at(-1)?.amount||0}
function progress(goal){return clamp(current(goal)/goal.target*100,0,100)}
function completed(goal){return current(goal)>=goal.target}
function totalSaved(){return goals.reduce((s,g)=>s+current(g),0)}
function totalTarget(){return goals.reduce((s,g)=>s+g.target,0)}
function totalAllocation(){return goals.filter(g=>!completed(g)).reduce((s,g)=>s+g.contribution,0)}
function selectedGoal(){return goals.find(g=>g.id===selectedGoalId)||goals[0]||null}

function render(){
  if(!goals.some(g=>g.id===selectedGoalId)) selectedGoalId=goals[0]?.id||null;
  renderMetrics(); renderGoals(); renderSelector(); renderAnalytics(); renderAllocation();
>>>>>>> origin/main
}

function renderMetrics(){
  const saved=totalSaved(), target=totalTarget(), pct=target?clamp(saved/target*100,0,100):0;
  $("#total-saved").textContent=money.format(saved);
  $("#total-target-copy").textContent=target?`${money.format(target)} combined target`:"Across all goals";
  $("#overall-progress").textContent=`${pct.toFixed(1)}%`;
  $("#overall-progress-bar").style.width=`${pct}%`;
  $("#sidebar-total-saved").textContent=money.format(saved);
  $("#sidebar-progress").style.width=`${pct}%`;
  $("#sidebar-progress-copy").textContent=`${pct.toFixed(1)}% funded`;
  $("#active-goals").textContent=goals.filter(g=>!completed(g)).length;
  $("#completed-goals-copy").textContent=`${goals.filter(completed).length} completed`;
  $("#monthly-allocation").textContent=money.format(totalAllocation());

  const recentChanges=goals.map(g=>{
    const h=g.history; return h.length>1?h.at(-1).amount-h.at(-2).amount:0;
  }).filter(v=>v!==0);
  const latest=recentChanges.reduce((s,v)=>s+v,0);
  $("#portfolio-change").textContent=latest>0?`+${money.format(latest)} latest`:latest<0?`${money.format(latest)} latest`:"No updates yet";

  const unfinished=goals.filter(g=>!completed(g)).sort((a,b)=>progress(b)-progress(a));
  const closest=unfinished[0];
  $("#closest-goal").textContent=closest?closest.name:"—";
  $("#closest-goal-copy").textContent=closest?`${progress(closest).toFixed(0)}% complete`:(goals.length?"All goals completed":"Create your first goal");
}

<<<<<<< HEAD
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
=======
function renderGoals(){
  const grid=$("#goal-grid"), empty=$("#goal-empty");
  const visible=goals.filter(g=>filter==="all"||(filter==="active"&&!completed(g))||(filter==="completed"&&completed(g)));
  grid.innerHTML="";
  empty.hidden=goals.length>0;
  if(!goals.length)return;
  visible.forEach(goal=>{
    const saved=current(goal), pct=progress(goal), remaining=Math.max(goal.target-saved,0);
    const card=document.createElement("article");
    card.className="goal-card";
    card.style.setProperty("--goal-color",colors[goal.color]);
    card.innerHTML=`
      <div class="goal-card-header">
        <div class="goal-identity"><div class="goal-icon">${icons[goal.category]}</div><div><h3>${escapeHtml(goal.name)}</h3><span class="goal-category">${categoryNames[goal.category]}</span></div></div>
        <div class="goal-menu">
          <button class="goal-menu-button" type="button" aria-label="Goal menu">···</button>
          <div class="goal-menu-list">
            <button data-action="edit" type="button">Edit goal</button>
            <button data-action="export" type="button">Export CSV</button>
            <button class="danger" data-action="delete" type="button">Delete goal</button>
          </div>
        </div>
      </div>
      <div class="goal-amount"><strong>${money.format(saved)}</strong><span>of ${money.format(goal.target)}</span></div>
      <div class="progress-track"><span style="width:${pct}%"></span></div>
      <div class="goal-meta"><span>${pct.toFixed(1)}% complete</span><span>${remaining?`${money.format(remaining)} left`:"Completed"}</span></div>
      <div class="goal-actions">
        <button class="accent-action" data-action="update" type="button">+ Add update</button>
        <button data-action="view" type="button">View analytics</button>
      </div>`;
    card.querySelector(".goal-menu-button").addEventListener("click",e=>{e.stopPropagation();card.querySelector(".goal-menu").classList.toggle("open")});
    card.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>{
      const action=btn.dataset.action;
      if(action==="update") openUpdate(goal.id);
      if(action==="view"){selectedGoalId=goal.id;renderSelector();renderAnalytics();location.hash="analytics"}
      if(action==="edit") openGoal(goal.id);
      if(action==="delete") deleteGoal(goal.id);
      if(action==="export") exportGoal(goal);
    }));
    grid.appendChild(card);
>>>>>>> origin/main
  });
}

<<<<<<< HEAD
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
=======
function renderSelector(){
  const selector=$("#goal-selector");
  selector.innerHTML=goals.map(g=>`<option value="${escapeHtml(g.id)}">${icons[g.category]} ${escapeHtml(g.name)}</option>`).join("");
  selector.disabled=!goals.length;
  if(selectedGoalId)selector.value=selectedGoalId;
}

function forecastLabel(goal){
  const remaining=Math.max(goal.target-current(goal),0);
  if(!remaining)return "Completed";
  if(!goal.contribution)return "Not planned";
  const months=Math.ceil(remaining/goal.contribution), date=new Date();
  date.setMonth(date.getMonth()+months);
  return monthYear.format(date);
>>>>>>> origin/main
}

function renderAnalytics(){
  const goal=selectedGoal();
  const svg=$("#history-chart"), wrap=$("#chart-wrap"), empty=$("#chart-empty");
  if(!goal){
    $("#selected-goal-title").textContent="Goal analytics";
    ["#selected-saved","#selected-target","#selected-remaining"].forEach(s=>$(s).textContent=money.format(0));
    $("#selected-forecast").textContent="—"; svg.innerHTML="";wrap.hidden=true;empty.hidden=false;return;
  }
  $("#selected-goal-title").textContent=goal.name;
  $("#selected-saved").textContent=money.format(current(goal));
  $("#selected-target").textContent=money.format(goal.target);
  $("#selected-remaining").textContent=money.format(Math.max(goal.target-current(goal),0));
  $("#selected-forecast").textContent=forecastLabel(goal);

  if(!goal.history.length){svg.innerHTML="";wrap.hidden=true;empty.hidden=false;return}
  wrap.hidden=false;empty.hidden=true;drawChart(goal);
}

function drawChart(goal){
  const svg=$("#history-chart"), actual=goal.history;
  const forecast=[];
  if(goal.contribution>0){
    const last=actual.at(-1);
    for(let m=1;m<=6;m++){
      const date=new Date(last.date);date.setMonth(date.getMonth()+m);
      forecast.push({amount:Math.min(last.amount+goal.contribution*m,goal.target),date:date.toISOString(),forecast:true});
      if(forecast.at(-1).amount>=goal.target)break;
    }
  }
  const points=[...actual,...forecast], W=900,H=380,p={t:32,r:28,b:46,l:68},pw=W-p.l-p.r,ph=H-p.t-p.b;
  const max=Math.ceil(Math.max(goal.target,...points.map(x=>x.amount),1000)/1000)*1000;
  const minD=new Date(points[0].date).getTime(), maxD0=new Date(points.at(-1).date).getTime(), maxD=maxD0===minD?minD+86400000:maxD0;
  const x=d=>p.l+(new Date(d).getTime()-minD)/(maxD-minD)*pw, y=v=>p.t+ph-v/max*ph;
  const path=arr=>arr.map((pt,i)=>`${i?"L":"M"} ${x(pt.date).toFixed(2)} ${y(pt.amount).toFixed(2)}`).join(" ");
  let html=`<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${colors[goal.color]}" stop-opacity=".34"/><stop offset="100%" stop-color="${colors[goal.color]}" stop-opacity="0"/></linearGradient></defs>`;
  for(let i=0;i<5;i++){const v=max*i/4,yy=y(v);html+=`<line x1="${p.l}" y1="${yy}" x2="${W-p.r}" y2="${yy}" stroke="var(--line)"/><text x="${p.l-12}" y="${yy+4}" text-anchor="end" fill="var(--muted)" font-size="11">${v>=1000?`€${(v/1000).toFixed(v%1000?1:0)}k`:`€${v}`}</text>`}
  [0,Math.floor((points.length-1)/2),points.length-1].filter((v,i,a)=>a.indexOf(v)===i).forEach((idx,i,arr)=>{const pt=points[idx];html+=`<text x="${x(pt.date)}" y="${H-13}" text-anchor="${i===0?"start":i===arr.length-1?"end":"middle"}" fill="var(--muted)" font-size="11">${compactDate.format(new Date(pt.date))}</text>`});
  const gy=y(goal.target);html+=`<line x1="${p.l}" y1="${gy}" x2="${W-p.r}" y2="${gy}" stroke="var(--muted)" stroke-dasharray="5 7"/><text x="${W-p.r}" y="${Math.max(gy-9,14)}" text-anchor="end" fill="var(--muted)" font-size="11">Target ${money.format(goal.target)}</text>`;
  if(actual.length>1){html+=`<path d="${path(actual)} L ${x(actual.at(-1).date)} ${p.t+ph} L ${x(actual[0].date)} ${p.t+ph} Z" fill="url(#area)"/>`}
  html+=`<path d="${path(actual)}" fill="none" stroke="${colors[goal.color]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(forecast.length)html+=`<path d="${path([actual.at(-1),...forecast])}" fill="none" stroke="var(--muted)" stroke-width="3" stroke-dasharray="8 9"/>`;
  points.forEach((pt,i)=>html+=`<g class="chart-point" tabindex="0" data-index="${i}" transform="translate(${x(pt.date)} ${y(pt.amount)})"><circle r="10" fill="transparent"/><circle r="${pt.forecast?4.5:5.5}" fill="${pt.forecast?"var(--surface)":colors[goal.color]}" stroke="${pt.forecast?"var(--muted)":"var(--accent-deep)"}" stroke-width="2"/></g>`);
  svg.innerHTML=html;bindTooltip(points);
}

<<<<<<< HEAD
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
=======
function bindTooltip(points){
  const tip=$("#chart-tooltip"),wrap=$("#chart-wrap");
  $$(".chart-point").forEach(el=>{
    const show=()=>{const pt=points[Number(el.dataset.index)],box=el.getBoundingClientRect(),wb=wrap.getBoundingClientRect();tip.innerHTML=`<span>${fullDate.format(new Date(pt.date))}${pt.forecast?" · Forecast":""}</span><strong>${money.format(pt.amount)}</strong>`;tip.hidden=false;tip.style.left=`${box.left-wb.left+box.width/2}px`;tip.style.top=`${box.top-wb.top+box.height/2}px`};
    el.addEventListener("mouseenter",show);el.addEventListener("mouseleave",()=>tip.hidden=true);el.addEventListener("focus",show);el.addEventListener("blur",()=>tip.hidden=true);
  });
>>>>>>> origin/main
}

function renderAllocation(){
  const list=$("#allocation-list");
  list.innerHTML="";
  goals.filter(g=>!completed(g)).sort((a,b)=>b.contribution-a.contribution).forEach(g=>{
    const row=document.createElement("div");row.className="allocation-row";row.style.setProperty("--goal-color",colors[g.color]);
    row.innerHTML=`<span class="allocation-dot"></span><div class="allocation-copy"><strong>${escapeHtml(g.name)}</strong><span>${progress(g).toFixed(0)}% complete</span></div><strong>${money.format(g.contribution)}</strong>`;
    list.appendChild(row);
  });
  if(!list.children.length)list.innerHTML='<p class="metric-subtitle">No active monthly allocations.</p>';
  $("#allocation-total").textContent=money.format(totalAllocation());
}

function openGoal(id=null){
  const goal=goals.find(g=>g.id===id);
  $("#goal-dialog-title").textContent=goal?"Edit goal":"Create goal";
  $("#goal-id-input").value=goal?.id||"";
  $("#goal-name-input").value=goal?.name||"";
  $("#goal-target-input").value=goal?.target||"";
  $("#goal-contribution-input").value=goal?.contribution||"";
  $("#goal-category-input").value=goal?.category||"personal";
  $("#goal-color-input").value=goal?.color||"lime";
  $("#goal-form-message").textContent="";
  $("#goal-dialog").showModal();
}

<<<<<<< HEAD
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
=======
function saveGoal(e){
  e.preventDefault();
  const id=$("#goal-id-input").value,name=$("#goal-name-input").value.trim(),target=Number($("#goal-target-input").value),contribution=Number($("#goal-contribution-input").value)||0;
  if(!name||!Number.isFinite(target)||target<=0){$("#goal-form-message").textContent="Enter a name and valid target.";return}
  const existing=goals.find(g=>g.id===id);
  if(existing){Object.assign(existing,{name,target,contribution:Math.max(0,contribution),category:$("#goal-category-input").value,color:$("#goal-color-input").value})}
  else{const goal=normalizeGoal({id:uid(),name,target,contribution,category:$("#goal-category-input").value,color:$("#goal-color-input").value,history:[]});goals.push(goal);selectedGoalId=goal.id}
  saveGoals();$("#goal-dialog").close();render();
}

function openUpdate(goalId,entryId=null){
  const goal=goals.find(g=>g.id===goalId),entry=goal?.history.find(e=>e.id===entryId);
  if(!goal)return;
  $("#update-dialog-title").textContent=entry?`Edit ${goal.name} update`:`Update ${goal.name}`;
  $("#update-goal-id").value=goal.id;$("#update-entry-id").value=entry?.id||"";
  $("#update-amount-input").value=entry?.amount||current(goal)||"";
  $("#update-date-input").value=(entry?.date||new Date().toISOString()).slice(0,10);
  $("#update-form-message").textContent="";$("#update-dialog").showModal();
}

function saveUpdate(e){
  e.preventDefault();
  const goal=goals.find(g=>g.id===$("#update-goal-id").value),amount=Number($("#update-amount-input").value),date=$("#update-date-input").value,entryId=$("#update-entry-id").value;
  if(!goal||!Number.isFinite(amount)||amount<0||!date){$("#update-form-message").textContent="Enter a valid amount and date.";return}
  const iso=new Date(`${date}T12:00:00`).toISOString(),entry=goal.history.find(e=>e.id===entryId);
  if(entry){entry.amount=amount;entry.date=iso}else goal.history.push({id:uid(),amount,date:iso});
  goal.history.sort((a,b)=>new Date(a.date)-new Date(b.date));selectedGoalId=goal.id;saveGoals();$("#update-dialog").close();render();
}
>>>>>>> origin/main

function deleteGoal(id){
  const goal=goals.find(g=>g.id===id);
  if(!goal||!confirm(`Delete "${goal.name}" and all its history?`))return;
  goals=goals.filter(g=>g.id!==id);saveGoals();render();
}
function csvCell(v){const t=String(v);return /[",\n]/.test(t)?`"${t.replaceAll('"','""')}"`:t}
function download(name,rows){
  const csv=rows.map(r=>r.map(csvCell).join(",")).join("\n"),blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
function exportGoal(goal){
  const rows=[["Goal","Category","Target EUR","Monthly allocation EUR","Date","Saved EUR"]];
  if(goal.history.length)goal.history.forEach(e=>rows.push([goal.name,categoryNames[goal.category],goal.target,goal.contribution,e.date.slice(0,10),e.amount]));
  else rows.push([goal.name,categoryNames[goal.category],goal.target,goal.contribution,"",0]);
  download(`${goal.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-history.csv`,rows);
}
function exportAll(){
  if(!goals.length){alert("Create a goal before exporting.");return}
  const rows=[["Goal","Category","Target EUR","Monthly allocation EUR","Date","Saved EUR"]];
  goals.forEach(g=>g.history.length?g.history.forEach(e=>rows.push([g.name,categoryNames[g.category],g.target,g.contribution,e.date.slice(0,10),e.amount])):rows.push([g.name,categoryNames[g.category],g.target,g.contribution,"",0]));
  download(`goalpilot-export-${new Date().toISOString().slice(0,10)}.csv`,rows);
}

<<<<<<< HEAD
elements.monthlyContributionInput.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") calculateForecast();
  }
);
=======
function loadDemo(){
  if(goals.length&&!confirm("Replace your current goals with demo data?"))return;
  const now=new Date(), d=(months,amount)=>{const x=new Date(now);x.setMonth(x.getMonth()-months);return{id:uid(),date:x.toISOString(),amount}};
  goals=[
    normalizeGoal({name:"Porsche 911",target:50000,contribution:800,category:"vehicle",color:"lime",history:[d(4,4800),d(3,5600),d(2,6500),d(1,7350),d(0,8200)]}),
    normalizeGoal({name:"Japan trip",target:4500,contribution:300,category:"travel",color:"blue",history:[d(3,900),d(2,1450),d(1,1950),d(0,2400)]}),
    normalizeGoal({name:"Emergency fund",target:10000,contribution:400,category:"emergency",color:"violet",history:[d(2,3200),d(1,3650),d(0,4100)]})
  ];
  selectedGoalId=goals[0].id;saveGoals();render();
}
>>>>>>> origin/main

function applyTheme(theme){
  document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);
  $("#theme-icon").textContent=theme==="dark"?"☀":"☾";$("#theme-label").textContent=theme==="dark"?"Light mode":"Dark mode";
}

function bind(){
  $("#open-goal-dialog").addEventListener("click",()=>openGoal());
  $("#empty-new-goal").addEventListener("click",()=>openGoal());
  $("#goal-form").addEventListener("submit",saveGoal);
  $("#update-form").addEventListener("submit",saveUpdate);
  $$(".close-dialog").forEach(b=>b.addEventListener("click",()=>$("#goal-dialog").close()));
  $$(".close-update-dialog").forEach(b=>b.addEventListener("click",()=>$("#update-dialog").close()));
  $("#goal-selector").addEventListener("change",e=>{selectedGoalId=e.target.value;renderAnalytics()});
  $$(".filter-button").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;$$(".filter-button").forEach(x=>x.classList.toggle("active",x===b));renderGoals()}));
  $("#export-all-button").addEventListener("click",exportAll);
  $("#load-demo-button").addEventListener("click",loadDemo);
  $("#reset-app-button").addEventListener("click",()=>{if(confirm("Delete all GoalPilot data?")){goals=[];selectedGoalId=null;saveGoals();render()}});
  $("#theme-toggle").addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
  document.addEventListener("click",()=>$$(".goal-menu").forEach(m=>m.classList.remove("open")));
}

const storedTheme=localStorage.getItem(THEME_KEY);
applyTheme(storedTheme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
bind();render();
})();