const $ = (id) => document.getElementById(id);
const TROY_OUNCE_GRAMS = 31.1034768;
const state = { goldUsd: null, silverUsd: null, usdInr: null, points: [] };
const money = (value, digits = 2) => Number.isFinite(value) ? new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:digits,minimumFractionDigits:digits}).format(value) : "—";
const usd = value => Number.isFinite(value) ? new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(value) : "—";
const fmt = (value,d=2) => Number.isFinite(value) ? new Intl.NumberFormat("en-IN",{maximumFractionDigits:d}).format(value) : "—";
async function fetchJson(url){const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw new Error("Request failed: "+response.status);return response.json()}
async function loadMarket(){
  const status=$("marketStatus"); status.textContent="Refreshing market data…";
  const outcomes=await Promise.allSettled([
    fetchJson("https://api.gold-api.com/price/XAU"),
    fetchJson("https://api.gold-api.com/price/XAG"),
    fetchJson("https://open.er-api.com/v6/latest/USD")
  ]);
  const gold=outcomes[0].status==="fulfilled"?Number(outcomes[0].value.price):state.goldUsd;
  const silver=outcomes[1].status==="fulfilled"?Number(outcomes[1].value.price):state.silverUsd;
  const fx=outcomes[2].status==="fulfilled"?Number(outcomes[2].value.rates?.INR):state.usdInr;
  if(Number.isFinite(gold)&&gold>0)state.goldUsd=gold;
  if(Number.isFinite(silver)&&silver>0)state.silverUsd=silver;
  if(Number.isFinite(fx)&&fx>0)state.usdInr=fx;
  if(state.goldUsd&&state.silverUsd&&state.usdInr){
    renderMarket();
    status.textContent=outcomes.every(x=>x.status==="fulfilled")?"Live feed connected":"Showing latest available values";
    $("lastUpdated").textContent="Updated "+new Date().toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit"})+" IST";
  }else{
    status.textContent="Market feed unavailable";
    $("lastUpdated").textContent="Please retry in a moment";
  }
}
function renderMarket(){
  const g=state.goldUsd, s=state.silverUsd, fx=state.usdInr;
  const goldGram=g*fx/TROY_OUNCE_GRAMS, silverGram=s*fx/TROY_OUNCE_GRAMS;
  $("goldOunce").textContent=usd(g);$("silverOunce").textContent=usd(s);
  $("gold24").textContent=money(goldGram);$("gold22").textContent=money(goldGram*.916);$("gold18").textContent=money(goldGram*.75);$("gold10").textContent=money(goldGram*10);
  $("silverGram").textContent=money(silverGram);$("silver10").textContent=money(silverGram*10);$("silver100").textContent=money(silverGram*100);$("silverKg").textContent=money(silverGram*1000);
  $("ratio").textContent=fmt(g/s,1)+" : 1";$("fxRate").textContent="₹"+fmt(fx,2);$("goldUsd").textContent=usd(g);
  state.points.push({time:Date.now(),gold:goldGram,silver:silverGram});if(state.points.length>36)state.points.shift();
  $("chartRange").textContent=state.points.length+" OBSERVATIONS";
  drawChart();calculateMetal();calculateJewellery();
}
function drawChart(){
  const canvas=$("priceChart");if(!canvas)return;
  const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;canvas.width=Math.max(300,rect.width*dpr);canvas.height=210*dpr;
  const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);const w=canvas.width/dpr,h=canvas.height/dpr;
  ctx.clearRect(0,0,w,h);ctx.strokeStyle="#e8e4da";ctx.lineWidth=1;
  for(let i=0;i<4;i++){const y=12+i*(h-30)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  if(state.points.length<2){ctx.fillStyle="#8c968d";ctx.font="11px DM Sans";ctx.fillText("Live observations will appear here as data refreshes.",12,h/2);return}
  const min=Math.min(...state.points.flatMap(p=>[p.gold,p.silver]));const max=Math.max(...state.points.flatMap(p=>[p.gold,p.silver]));const span=max-min||1;
  const draw=(key,color)=>{ctx.beginPath();state.points.forEach((p,i)=>{const x=8+i*(w-16)/(state.points.length-1);const y=h-12-((p[key]-min)/span)*(h-30);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()};
  draw("gold","#b58c47");draw("silver","#738c87");
}
function calculateMetal(){
  if(!state.goldUsd||!state.silverUsd||!state.usdInr)return;
  const type=$("metalType").value,purity=Number($("purity").value),weight=Number($("weight").value);
  const base=(type==="gold"?state.goldUsd:state.silverUsd)*state.usdInr/TROY_OUNCE_GRAMS;
  $("metalResult").textContent=weight>0?money(base*purity*weight):"Enter a valid weight";
}
function calculateJewellery(){
  if(!state.goldUsd||!state.usdInr)return;
  const weight=Number($("jWeight").value),purity=Number($("jPurity").value),making=Number($("making").value),gst=Number($("gst").value);
  const metal=state.goldUsd*state.usdInr/TROY_OUNCE_GRAMS*purity*weight;
  const total=metal*(1+Math.max(0,making)/100)*(1+Math.max(0,gst)/100);
  $("jewelleryResult").textContent=weight>0?money(total):"Enter a valid weight";
}
["metalType","purity","weight"].forEach(id=>$(id).addEventListener("input",calculateMetal));
["jWeight","jPurity","making","gst"].forEach(id=>$(id).addEventListener("input",calculateJewellery));
$("menuToggle").addEventListener("click",()=>{const nav=$("mainNav");const open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));});
$("mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false")}));
$("year").textContent=new Date().getFullYear();
window.addEventListener("resize",drawChart);
loadMarket();setInterval(loadMarket,60000);
