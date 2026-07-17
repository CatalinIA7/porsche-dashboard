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
  });
}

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

function bindTooltip(points){
  const tip=$("#chart-tooltip"),wrap=$("#chart-wrap");
  $$(".chart-point").forEach(el=>{
    const show=()=>{const pt=points[Number(el.dataset.index)],box=el.getBoundingClientRect(),wb=wrap.getBoundingClientRect();tip.innerHTML=`<span>${fullDate.format(new Date(pt.date))}${pt.forecast?" · Forecast":""}</span><strong>${money.format(pt.amount)}</strong>`;tip.hidden=false;tip.style.left=`${box.left-wb.left+box.width/2}px`;tip.style.top=`${box.top-wb.top+box.height/2}px`};
    el.addEventListener("mouseenter",show);el.addEventListener("mouseleave",()=>tip.hidden=true);el.addEventListener("focus",show);el.addEventListener("blur",()=>tip.hidden=true);
  });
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