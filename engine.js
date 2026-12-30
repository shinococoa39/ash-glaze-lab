/**
 * engine.js — ASH → GLAZE
 * Calculation logic only. No UI. Load after config.js and data.js.
 */

// ── Storage ───────────────────────────────
function storageLoad(key,fb){ try{return JSON.parse(localStorage.getItem(key))??fb}catch{return fb} }
function storageSave(key,v){
  try{ localStorage.setItem(key,JSON.stringify(v)); return true; }
  catch(e){
    // Quota exceeded (usually photos) — tell the user instead of failing silently.
    if(typeof toast==='function') toast('⚠ Storage full — export a backup, then remove some photos');
    console.error('storageSave failed',key,e); return false;
  }
}

// ── App data ──────────────────────────────
let materials   = storageLoad('ashglaze_materials',   defaultMaterials);
let categories  = storageLoad('ashglaze_categories',  defaultCategories);
let experiments = storageLoad('ashglaze_experiments', defaultExperiments);
let glazes      = storageLoad('ashglaze_glazes',      defaultGlazes);

function buildRawMaterials(){
  const m={...rawMaterialsBase};
  materials.forEach(x=>{m[x.name]=x.ox});
  return m;
}

// ── State ─────────────────────────────────
const defaultState = {
  page:'home', material:'banana',
  materialTab:'All', experimentFilter:'All', experimentStatus:'All',
  search:'', cone:'6', atmosphere:'Oxidation',
  recipe:[['Banana peel',20],['Feldspar',30],['Whiting',30],['Kaolin',20]],
  editingMaterial:null, editingExperiment:null,
  showMaterialForm:false, showExperimentForm:false,
  activeGlazePopup:null, compareIds:[],
  showBenchmarks:true, benchmarkConeFilter:'All',
  showCrazed:true, showHighestGloss:true, showRatioGuides:false,
  stullSelectedRegion:null, batchSize:100,
  color:{Cu:0.5,Fe:1,Mn:0,Co:0,Ti:0}
};
let state = {...defaultState, ...storageLoad('ashglaze_state',{})};
if(!Array.isArray(state.recipe)||!state.recipe.length) state.recipe=[...defaultState.recipe];
if(!state.color) state.color={...defaultState.color};

function saveAll(){
  storageSave('ashglaze_materials',materials);
  storageSave('ashglaze_categories',categories);
  storageSave('ashglaze_experiments',experiments);
  storageSave('ashglaze_glazes',glazes);
  storageSave('ashglaze_state',state);
}

// ── Lookups ───────────────────────────────
function newId(p){return p+Date.now().toString(36)}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||newId('id')}
function materialById(id){return materials.find(m=>m.id===id)||materials[0]||{id:'',name:'(no materials)',cat:'',note:'',thumb:'thumb-banana',ox:{}}}
function glazeById(id){return glazes.find(g=>g.id===id)}
function expById(id){return experiments.find(e=>e.id===id)}

// ── UMF — molecular weight based ─────────
function calcRecipe(recipe=state.recipe){
  const raw=buildRawMaterials();
  const moles=Object.fromEntries(oxideKeys.map(k=>[k,0]));
  const unknown=[];
  recipe.forEach(([name,pct])=>{
    if(!(name in raw)) unknown.push(name);
    const ox=raw[name]||{};
    const f=Math.max(0,parseFloat(pct)||0)/100;
    oxideKeys.forEach(k=>{moles[k]+=(ox[k]||0)/100*f/molecularWeights[k]});
  });
  const fluxMoles=moles.CaO+moles.MgO+moles.K2O+moles.Na2O;
  const umf={};
  oxideKeys.forEach(k=>{umf[k]=fluxMoles?moles[k]/fluxMoles:0});
  const ratio=umf.Al2O3?umf.SiO2/umf.Al2O3:0;
  const total=recipe.reduce((s,[,p])=>s+(parseFloat(p)||0),0);
  const seger={
    R2O:  umf.K2O+umf.Na2O,
    RO:   umf.CaO+umf.MgO,
    R2O3: umf.Al2O3+umf.Fe2O3,
    RO2:  umf.SiO2,
    R2O5: umf.P2O5
  };
  return {moles,umf,fluxMoles,ratio,seger,total,unknown};
}

// ── COE ───────────────────────────────────
function calcCOE(umf){
  // Eppler additive factors apply per mole percent, not per UMF unit.
  // coeCoefficients are stored ×10, so: COE = Σ mol% × (factor/10).
  const totalMoles=oxideKeys.reduce((s,k)=>s+(umf[k]||0),0);
  if(!totalMoles) return 0;
  return oxideKeys.reduce((s,k)=>s+((umf[k]||0)/totalMoles*100)*((coeCoefficients[k]||0)/10),0);
}
// Per-oxide COE contribution (same basis as calcCOE), for breakdowns.
function coeContribution(umf,k){
  const totalMoles=oxideKeys.reduce((s,x)=>s+(umf[x]||0),0);
  if(!totalMoles) return 0;
  return ((umf[k]||0)/totalMoles*100)*((coeCoefficients[k]||0)/10);
}

// ── Target range check ────────────────────
function checkTargetRanges(umf,cone){
  const ranges=oxideTargetRanges[cone]||oxideTargetRanges['6'];
  const r={};
  Object.entries(ranges).forEach(([k,[mn,mx]])=>{
    const v=umf[k]||0;
    r[k]=v<mn?'low':v>mx?'high':'ok';
  });
  return r;
}

// ── Prediction ────────────────────────────
function predictGlaze(cr){
  const {umf,ratio}=cr;
  const zone=getStullZone(umf.SiO2,umf.Al2O3);
  return {
    zone,
    surfaceLabel:zone.label,
    flowLabel:(umf.Al2O3<0.25||ratio>10)?'Medium–High':'Low–Medium',
    crystallizeLabel:umf.P2O5>0.04?'Possible':'Needs testing',
    colorLabel:umf.Fe2O3>0.015?'Iron tones':'Light / neutral',
    coe:calcCOE(umf)
  };
}

// ── Benchmark nearest glaze ───────────────
function findNearestBenchmark(umf, coneFilter='All'){
  const dims=['SiO2','Al2O3','CaO','K2O','Na2O','MgO'];
  const candidates = coneFilter==='All'
    ? benchmarkGlazes
    : benchmarkGlazes.filter(b=>b.cone===coneFilter.replace('Cone ',''));
  if(!candidates.length) return null;

  let best=null, bestDist=Infinity;
  candidates.forEach(bm=>{
    const dist=Math.sqrt(dims.reduce((s,k)=>{
      const d=(umf[k]||0)-(bm.umf[k]||0); return s+d*d;
    },0));
    if(dist<bestDist){bestDist=dist;best=bm}
  });
  if(!best) return null;

  const sim=Math.max(0,Math.round((1-bestDist/2)*100));
  const diffs={};
  dims.forEach(k=>{
    const d=(umf[k]||0)-(best.umf[k]||0);
    diffs[k]={val:d,dir:d>0.05?'higher':d<-0.05?'lower':'similar'};
  });
  return {glaze:best,similarity:sim,diffs};
}

// ── Sensitivity analysis ──────────────────
function sensitivityAnalysis(recipe=state.recipe){
  const base=calcRecipe(recipe);
  return recipe.map(([name],i)=>{
    const modified=recipe.map(([n,p],j)=>[n, j===i?(parseFloat(p)||0)+5:p]);
    const mod=calcRecipe(modified);
    const deltaUMF={};
    oxideKeys.forEach(k=>{deltaUMF[k]=mod.umf[k]-base.umf[k]});
    return {name,deltaUMF};
  });
}

// ── Experiment diff ───────────────────────
function experimentDiff(expA, expB){
  const ga=glazeById(expA.glazeId);
  const gb=glazeById(expB.glazeId);
  if(!ga||!gb) return null;
  const ra=calcRecipe(ga.recipe);
  const rb=calcRecipe(gb.recipe);
  const delta={};
  oxideKeys.forEach(k=>{delta[k]=rb.umf[k]-ra.umf[k]});
  return {ra,rb,delta};
}

// ── Color lab ─────────────────────────────
function calcColor(c=state.color){
  const {Cu,Fe,Mn,Co,Ti}=c;
  const h=((95-Cu*55+Co*180+Mn*30+Fe*20+Ti*8)%360+360)%360;
  const s=Math.min(80,22+Cu*45+Co*40+Fe*25);
  const l=Math.max(28,Math.min(78,65-Fe*18-Mn*8+Ti*4));
  return {
    current:`hsl(${h},${s}%,${l}%)`,
    variations:[-35,-20,-8,8,22,38].map((d,i)=>
      `hsl(${(h+d+360)%360},${Math.min(88,s+i*3)}%,${Math.max(25,Math.min(78,l+(i-2)*4))}%)`)
  };
}

// ── Stull Chart: SVG coordinate mapping ───
// Axis: SiO₂ 0–7.2 / Al₂O₃ 0–1.0
const STULL_VIEW = { w:640, h:360, padL:48, padR:20, padT:20, padB:44 };

/**
 * Convert UMF coordinates to SVG screen coordinates.
 * Returns null if point is outside chart range (no forced clamping).
 */
function stullUmfToSvg(si, al){
  const {w,h,padL,padR,padT,padB} = STULL_VIEW;
  const cfg = stullChartConfig.axis;
  const plotW = w-padL-padR;
  const plotH = h-padT-padB;
  if(si < cfg.x.min || si > cfg.x.max || al < cfg.y.min || al > cfg.y.max) return null;
  return {
    x: padL + (si-cfg.x.min)/(cfg.x.max-cfg.x.min)*plotW,
    y: padT + plotH - (al-cfg.y.min)/(cfg.y.max-cfg.y.min)*plotH
  };
}

/** Backward-compatible alias */
function stullToSvg(si,al){ return stullUmfToSvg(si,al)||{x:0,y:0}; }

function getStullPoints(){
  const pts=[];
  glazes.forEach(g=>{
    const r=calcRecipe(g.recipe);
    const pos=stullUmfToSvg(r.umf.SiO2,r.umf.Al2O3);
    const cl=classifyStull(r.umf.SiO2,r.umf.Al2O3);
    pts.push({id:g.id,label:g.name,pos,isCurrent:false,isBenchmark:false,
      classification:cl,umf:r.umf,outsideChart:!pos});
  });
  const cur=calcRecipe(state.recipe);
  const curPos=stullUmfToSvg(cur.umf.SiO2,cur.umf.Al2O3);
  const curCl=classifyStull(cur.umf.SiO2,cur.umf.Al2O3);
  pts.push({id:'__current',label:'Current recipe',pos:curPos,isCurrent:true,isBenchmark:false,
    classification:curCl,umf:cur.umf,outsideChart:!curPos});
  return pts;
}

function getBenchmarkPoints(coneFilter='All'){
  const list=coneFilter==='All'
    ? benchmarkGlazes
    : benchmarkGlazes.filter(b=>b.cone===coneFilter.replace('Cone ',''));
  return list.map(bm=>{
    const pos=stullUmfToSvg(bm.umf.SiO2,bm.umf.Al2O3);
    return {...bm,pos,outsideChart:!pos,isBenchmark:true};
  });
}

// ── Dashboard stats ───────────────────────
function dashboardStats(){
  const byStatus={};
  experimentStatuses.forEach(s=>{byStatus[s]=0});
  experiments.forEach(e=>{if(byStatus[e.status]!==undefined)byStatus[e.status]++});
  const recent=experiments.slice(0,5);
  const planned=experiments.filter(e=>e.status==='Planned');
  const avgScores={};
  const scored=experiments.filter(e=>e.scores&&Object.values(e.scores).some(v=>v>0));
  Object.keys(scoreLabels).forEach(k=>{
    const vals=scored.map(e=>e.scores?.[k]||0).filter(v=>v>0);
    avgScores[k]=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;
  });
  return {byStatus,recent,planned,avgScores,total:experiments.length};
}
