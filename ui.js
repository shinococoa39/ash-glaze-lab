/**
 * ui.js — ASH → GLAZE
 * All HTML rendering. No logic here.
 * Load after engine.js.
 */

function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}

// ── Header / Footer ───────────────────────
function Header(){
  return `<header class="topbar">
    <div class="logo">ASH<span>→</span>GLAZE</div>
    <nav class="nav" role="navigation" aria-label="Main navigation">
      ${navItems.map(([id,l])=>`
        <button class="${state.page===id?'active':''}" onclick="go('${id}')"
          aria-current="${state.page===id?'page':'false'}">${l}</button>`).join('')}
    </nav>
    <div class="topbar-actions">
      <button class="icon-btn" onclick="exportData()" title="Export backup (JSON)">⬇</button>
      <label class="icon-btn" title="Import backup (JSON)" style="cursor:pointer">⬆<input type="file" accept="application/json,.json" style="display:none" onchange="importData(this)"></label>
      <button class="icon-btn" onclick="toast('Data auto-saved in this browser')" title="Save status">◌</button>
      <button class="icon-btn danger-btn" onclick="confirmReset()" title="Reset all data">↺</button>
    </div>
  </header>`;
}
function Footer(){return `<footer class="footer">ASH → GLAZE · Circular Ceramic Materials Lab · local prototype</footer>`}

// ── Status badge ──────────────────────────
const statusColors={Planned:'#8da58f','In Progress':'#c7a55c',Fired:'#668ca1',Analyzed:'#9b7a52',Complete:'#506a5a'};
function StatusBadge(s){return `<span class="status-badge" style="background:${statusColors[s]||'#888'}22;color:${statusColors[s]||'#888'};border:1px solid ${statusColors[s]||'#888'}44">${esc(s)}</span>`}

// ── Score bar ─────────────────────────────
function ScoreBar(val,max=5){
  const pct=Math.round((val/max)*100);
  const col=val>=4?'#5a9068':val>=2?'#c7a55c':'#9b5b52';
  return `<div class="score-bar"><div class="score-fill" style="width:${pct}%;background:${col}"></div></div>`;
}

// ═══════════════════════════════════════════
// HOME — Research Dashboard
// ═══════════════════════════════════════════
function Home(){
  const stats=dashboardStats();
  const cur=calcRecipe();
  const pred=predictGlaze(cur);
  const nearest=findNearestBenchmark(cur.umf,`Cone ${state.cone}`);

  return `<main class="page">
    <div class="dash-header">
      <div><h2>Research Dashboard</h2><p class="muted" style="margin:2px 0">ASH → GLAZE Lab Notebook</p></div>
      <div style="display:flex;gap:8px">
        <button class="primary" onclick="openExperimentForm()">＋ New experiment</button>
        <button class="secondary" onclick="go('glaze')">Glaze Lab</button>
      </div>
    </div>

    <!-- Status overview -->
    <div class="dash-status-row">
      ${experimentStatuses.map(s=>`
        <div class="status-tile" onclick="state.experimentFilter='All';state.experimentStatus='${s}';go('experiments')">
          <div class="status-count" style="color:${statusColors[s]||'#888'}">${stats.byStatus[s]||0}</div>
          <div class="status-label">${s}</div>
        </div>`).join('')}
      <div class="status-tile">
        <div class="status-count">${stats.total}</div>
        <div class="status-label">Total</div>
      </div>
    </div>

    <div class="dash-grid">
      <!-- Recent experiments -->
      <div class="dash-panel">
        <div class="dash-panel-head"><span>Recent experiments</span><button class="link-btn" onclick="go('experiments')">All →</button></div>
        ${stats.recent.length===0?'<p class="muted" style="font-size:12px">No experiments yet.</p>':
          stats.recent.map(e=>{
            const m=materialById(e.materialId);
            return `<div class="dash-exp-row" onclick="editExperiment('${e.id}')">
              <div class="dash-exp-thumb">
                ${e.photo?`<img src="${e.photo}" class="dash-thumb-img">`:`<div class="tile-mini ${esc(e.photoClass||'tile')}"></div>`}
              </div>
              <div class="dash-exp-info">
                <div class="dash-exp-title">${esc(e.title)}</div>
                <div class="dash-exp-meta">${esc(e.sampleCode||'—')} · ${esc(e.date)} · ${esc(m?.name||'')}</div>
              </div>
              ${StatusBadge(e.status||'—')}
            </div>`;
          }).join('')}
      </div>

      <!-- Planned queue -->
      <div class="dash-panel">
        <div class="dash-panel-head"><span>Planned experiments</span><span class="muted" style="font-size:11px">${stats.planned.length} queued</span></div>
        ${stats.planned.length===0?'<p class="muted" style="font-size:12px">Queue is empty.</p>':
          stats.planned.map(e=>`
            <div class="dash-exp-row" onclick="editExperiment('${e.id}')">
              <div class="dash-exp-info" style="padding-left:0">
                <div class="dash-exp-title">${esc(e.sampleCode||'—')} · ${esc(e.title)}</div>
                <div class="dash-exp-meta">${esc(e.cone)} · ${esc(e.atmosphere)} · ${esc(e.next||'')}</div>
              </div>
              <button class="icon-btn" onclick="event.stopPropagation();markFired('${e.id}')">→</button>
            </div>`).join('')}
      </div>

      <!-- Current recipe quick status -->
      <div class="dash-panel">
        <div class="dash-panel-head"><span>Current recipe in Glaze Lab</span><button class="link-btn" onclick="go('glaze')">Edit →</button></div>
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">
          <div class="zone-pill" style="background:${pred.zone.color}22;border:1px solid ${pred.zone.color};color:#333;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:600">${pred.zone.label}</div>
          <div style="font-size:11px;color:var(--muted)">Si:Al ${cur.ratio.toFixed(2)} · COE ${pred.coe.toFixed(1)}</div>
        </div>
        ${nearest?`
          <div class="nearest-box">
            <div class="nearest-label">Nearest benchmark</div>
            <div class="nearest-name" style="color:${nearest.glaze.color}">${esc(nearest.glaze.name)}</div>
            <div class="nearest-sim">Similarity: ${nearest.similarity}%</div>
            <div class="nearest-desc muted">${esc(nearest.glaze.desc)}</div>
          </div>`:''}
        <button class="secondary" style="margin-top:10px;width:100%" onclick="go('glaze')">Open Glaze Lab →</button>
      </div>

      <!-- Average scores -->
      <div class="dash-panel">
        <div class="dash-panel-head"><span>Average firing scores</span><span class="muted" style="font-size:11px">rated experiments only</span></div>
        ${Object.entries(scoreLabels).map(([k,l])=>{
          const v=stats.avgScores[k];
          return `<div class="score-row">
            <span class="score-name">${l}</span>
            ${v!==null?ScoreBar(v):`<span class="muted" style="font-size:11px">no data</span>`}
            ${v!==null?`<span class="score-num">${v.toFixed(1)}</span>`:''}
          </div>`;
        }).join('')}
      </div>
    </div>
  </main>`;
}

// ═══════════════════════════════════════════
// MATERIALS
// ═══════════════════════════════════════════
function MaterialCard(m){
  return `<article class="material-card" onclick="material('${m.id}')">
    <div class="material-thumb ${esc(m.thumb)}"></div>
    <div class="material-info"><strong>${esc(m.name)}</strong><span class="mini-badge">${esc(m.cat)}</span></div>
  </article>`;
}
function Materials(){
  const filtered=materials.filter(m=>
    (state.materialTab==='All'||m.cat===state.materialTab)&&
    (state.search===''||m.name.toLowerCase().includes(state.search.toLowerCase())));
  const editing=materials.find(m=>m.id===state.editingMaterial);
  return `<main class="page">
    <div class="page-title">
      <div><div class="eyebrow">Materials</div><h2>Materials library</h2></div>
      <div class="page-actions">
        <button class="secondary" onclick="addCategory()">＋ Tab</button>
        <button class="primary" onclick="openMaterialForm()">＋ Add material</button>
      </div>
    </div>
    <div class="toolbar">
      <div class="tabs">
        <button class="tab ${state.materialTab==='All'?'active':''}" onclick="state.materialTab='All';render()">All <span>${materials.length}</span></button>
        ${categories.map((c,i)=>`<button class="tab ${state.materialTab===c?'active':''}" onclick="state.materialTab=categories[${i}];render()">${esc(c)} <span>${materials.filter(m=>m.cat===c).length}</span></button>`).join('')}
      </div>
      <div class="toolbar-right">
        <button class="secondary" onclick="manageTabs()">Edit tab</button>
        <input class="search" value="${esc(state.search)}" onchange="state.search=this.value;saveAll();render()" placeholder="Search… (Enter)">
      </div>
    </div>
    ${state.showMaterialForm?MaterialForm(editing):''}
    <div class="material-grid large-material-grid">
      ${filtered.map(MaterialCard).join('')}
      ${filtered.length===0?'<div class="empty panel">No materials in this tab.</div>':''}
    </div>
  </main>`;
}
function MaterialForm(m){
  const isEdit=!!m;
  const dc=state.materialTab==='All'?categories[0]:state.materialTab;
  return `<div class="panel editor-panel">
    <div class="editor-head">
      <div><div class="eyebrow">${isEdit?'EDIT':'NEW'}</div><h3>${isEdit?'Edit material':'Add material'}</h3></div>
      <button class="icon-btn" onclick="closeMaterialForm()">×</button>
    </div>
    <div class="form-grid">
      <div>
        <div class="field"><label>Name *</label><input id="mf-name" value="${esc(m?.name||'')}" placeholder="e.g. Orange peel"></div>
        <div class="field"><label>Category *</label><select id="mf-cat">${categories.map(c=>`<option ${c===(m?.cat||dc)?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
        <div class="field"><label>Notes</label><textarea id="mf-note" rows="5" placeholder="Source, ashing conditions, analysis method…">${esc(m?.note||'')}</textarea></div>
      </div>
      <div>
        <div class="oxide-edit-grid">
          ${oxideKeys.map(k=>`<div class="field"><label>${k} <small class="muted">${oxideRoles[k][0]}</small></label><input id="mf-${k}" type="number" step="0.01" value="${m?.ox?.[k]??0}"></div>`).join('')}
        </div>
        <div class="notice">Values are wt% of the ash (as analysed). Sum: <b>${m?Object.values(m.ox||{}).reduce((a,b)=>a+(+b||0),0).toFixed(1):'0'}%</b> — under 100% is normal (LOI / unlisted oxides); over 100% means a typo.</div>
      </div>
    </div>
    <div class="editor-actions">
      <button class="secondary" onclick="closeMaterialForm()">Cancel</button>
      <button class="primary" onclick="saveMaterial('${m?.id||''}')">${isEdit?'Save':'Add material'}</button>
    </div>
  </div>`;
}

// ── Detail / Ash / Chemistry / Atlas (compact) ────
function Detail(){
  const m=materialById(state.material);
  return `<main class="page">
    <div class="page-title">
      <div><div class="eyebrow">Detail</div><h2>${esc(m.name)}</h2></div>
      <div class="page-actions">
        <button class="secondary" onclick="openMaterialForm('${m.id}')">Edit</button>
        <button class="secondary danger" onclick="deleteMaterial('${m.id}')">Delete</button>
        <button class="secondary" onclick="go('materials')">← Back</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <div class="material-thumb ${esc(m.thumb)}" style="height:200px;border-radius:10px"></div>
        <p style="margin-top:12px;font-size:13px">${esc(m.note)}</p>
        <div class="notice">Composition varies with origin, ashing temperature and wash conditions. Listed oxides sum to ${Object.values(m.ox||{}).reduce((a,b)=>a+(+b||0),0).toFixed(1)} wt% (rest = LOI / unlisted).</div>
      </div>
      <div class="panel">
        <h3>Oxide composition (wt%)</h3>
        <table class="table chem-table">
          <thead><tr><th>Oxide</th><th>wt%</th><th>Role</th></tr></thead>
          <tbody>${oxideKeys.map(k=>`<tr><td>${k}</td><td>${m.ox[k]??0}</td><td><span class="role">${oxideRoles[k][0]}</span></td></tr>`).join('')}</tbody>
        </table>
        <button class="primary" style="margin-top:12px" onclick="go('chemistry')">Edit composition →</button>
      </div>
    </div>
  </main>`;
}
function Ash(){ return Chemistry(); }
function Chemistry(){
  // Chemistry = "understand and edit your RAW MATERIAL compositions"
  // Glaze Lab  = "design a recipe and see its UMF / Stull position"
  const m = materialById(state.material);

  // Build comparison table: all materials × all oxides
  const compRows = materials.map(mat => {
    const highlight = mat.id === state.material;
    return `<tr style="${highlight?'background:#f0f4ee;font-weight:600':''}">
      <td style="cursor:pointer;color:var(--sage-dark)" onclick="state.material='${mat.id}';saveAll();render()">${esc(mat.name)}</td>
      ${oxideKeys.map(k=>{
        const v = mat.ox[k]??0;
        // Heat-map intensity: brighter = higher relative value
        const maxV = Math.max(...materials.map(x=>x.ox[k]??0));
        const pct  = maxV>0 ? Math.round((v/maxV)*100) : 0;
        const bg   = pct>70?'#c8ddc8':pct>40?'#deeade':pct>10?'#eef4ee':'transparent';
        return `<td style="font-family:'DM Mono',monospace;font-size:11px;text-align:right;background:${bg};padding:5px 8px">${v||'—'}</td>`;
      }).join('')}
    </tr>`;
  }).join('');

  return `<main class="page">
    <!-- Page header with clear role statement -->
    <div class="page-title">
      <div>
        <div class="eyebrow">Chemistry</div>
        <h2>Ash composition viewer</h2>
        <p class="muted" style="margin-top:4px">
          <strong>This page:</strong> view and edit the oxide wt% of each raw material (ash analysis data).<br>
          <strong>Glaze Lab:</strong> design a recipe from those materials and calculate UMF / Stull position.
        </p>
      </div>
      <button class="secondary" onclick="go('glaze')">→ Glaze Lab</button>
    </div>

    <!-- Role explainer cards -->
    <div class="chem-role-strip">
      ${[
        {group:'R₂O',  oxides:'K₂O · Na₂O',  role:'Alkali flux',         desc:'Lower melting temperature. Strong effect on COE.',          color:'#c7a55c'},
        {group:'RO',   oxides:'CaO · MgO',    role:'Alkaline earth flux', desc:'Stabilise melt. CaO → hardness, MgO → smooth surface.',    color:'#7698aa'},
        {group:'R₂O₃', oxides:'Al₂O₃ · Fe₂O₃',role:'Amphoteric',         desc:'Al₂O₃ controls viscosity and surface. Fe₂O₃ adds colour.', color:'#9b7a52'},
        {group:'RO₂',  oxides:'SiO₂ · P₂O₅',  role:'Glass former',        desc:'SiO₂ builds the glass network. Higher → harder, glossier.', color:'#8faa8b'}
      ].map(c=>`
        <div class="chem-role-card" style="border-top:3px solid ${c.color}">
          <div class="chem-role-group" style="color:${c.color}">${c.group}</div>
          <div class="chem-role-oxides">${c.oxides}</div>
          <div class="chem-role-label">${c.role}</div>
          <div class="chem-role-desc muted">${c.desc}</div>
        </div>`).join('')}
    </div>

    <!-- Two-column: edit selected + compare all -->
    <div class="grid-2" style="margin-top:20px;align-items:start">

      <!-- Left: edit selected material's composition -->
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h3>Edit composition</h3>
          <select onchange="state.material=this.value;saveAll();render()" style="font-size:12px;padding:6px 8px;border:1px solid var(--line);border-radius:7px;background:#fff">
            ${materials.map(x=>`<option value="${x.id}" ${x.id===m.id?'selected':''}>${esc(x.name)}</option>`).join('')}
          </select>
        </div>
        <div class="notice" style="margin-bottom:12px">
          Enter oxide wt% from XRF analysis or literature. Values here feed directly into recipe calculations in Glaze Lab.
        </div>
        <table class="table chem-table">
          <thead>
            <tr>
              <th>Oxide</th>
              <th>wt%</th>
              <th>Mol. wt.</th>
              <th>Group</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            ${oxideKeys.map(k=>`
              <tr>
                <td><b>${k}</b></td>
                <td><input class="mini-input" value="${m.ox[k]??0}"
                  onchange="materialById('${m.id}').ox['${k}']=parseFloat(this.value)||0;saveAll()"></td>
                <td style="font-family:'DM Mono',monospace;color:var(--muted);font-size:11px">${molecularWeights[k]}</td>
                <td style="font-size:10px;color:var(--muted)">${oxideRoles[k][1]}</td>
                <td><span class="role">${oxideRoles[k][0]}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>
        <div class="editor-actions" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
          <button class="secondary" onclick="openMaterialForm('${m.id}')">Full edit form</button>
          <button class="primary" onclick="saveAll();toast('Composition saved')">Save composition →</button>
        </div>
      </div>

      <!-- Right: heat-map comparison of all materials -->
      <div class="panel" style="overflow-x:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3>All materials — oxide comparison</h3>
          <span class="muted" style="font-size:10px">Colour intensity = relative value per oxide</span>
        </div>
        <table class="table" style="min-width:520px;font-size:11px">
          <thead>
            <tr>
              <th>Material</th>
              ${oxideKeys.map(k=>`<th style="text-align:right;font-family:'DM Mono',monospace">${k}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${compRows}</tbody>
        </table>
        <p class="muted" style="font-size:10px;margin-top:8px">Click a material name to select it for editing on the left.</p>
      </div>
    </div>

    <!-- COE reference -->
    <div class="grid-2" style="margin-top:16px">
      <div class="panel">
        <h3>COE (Thermal expansion) reference</h3>
        <p style="font-size:13px">COE is calculated in <strong>Glaze Lab</strong> from oxide mole % × Eppler additive factors (result in ×10⁻⁷/°C). Use it to match glaze to clay body and avoid crazing or shivering.</p>
        <table class="table" style="margin-top:10px;font-size:12px">
          <thead><tr><th>Oxide</th><th>COE coeff.</th><th>Effect</th></tr></thead>
          <tbody>
            ${Object.entries(coeCoefficients).filter(([,v])=>v!==0).map(([k,v])=>`
              <tr>
                <td>${k}</td>
                <td style="font-family:'DM Mono',monospace">${v>0?'+':''}${v}</td>
                <td style="font-size:10px;color:var(--muted)">${v>10?'Strongly raises COE':v>0?'Raises COE':v<0?'Lowers COE':'Neutral'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
        <div class="notice" style="margin-top:10px">
          Typical targets: earthenware 60–70 · stoneware 55–65 · porcelain 50–60
        </div>
      </div>
      <div class="panel">
        <h3>Molecular weights used in UMF</h3>
        <p style="font-size:13px">UMF divides each oxide by its molecular weight to get moles, then normalises to flux = 1.000. This is the standard Seger / Digitalfire method.</p>
        <table class="table" style="margin-top:10px;font-size:12px">
          <thead><tr><th>Oxide</th><th>Mol. wt. (g/mol)</th></tr></thead>
          <tbody>
            ${Object.entries(molecularWeights).map(([k,v])=>`
              <tr><td>${k}</td><td style="font-family:'DM Mono',monospace">${v}</td></tr>`).join('')}
          </tbody>
        </table>
        <button class="primary" style="margin-top:12px" onclick="go('glaze')">Open Glaze Lab →</button>
      </div>
    </div>
  </main>`;
}
function Atlas(){
  return `<main class="page">
    <div class="page-title"><div><div class="eyebrow">Atlas</div><h2>Material atlas</h2></div><button class="primary" onclick="go('materials')">Manage →</button></div>
    <div class="atlas-grid">${materials.map(m=>`
      <article class="atlas-card" onclick="material('${m.id}')" style="cursor:pointer">
        <div class="material-thumb ${esc(m.thumb)}" style="height:100px;border-radius:8px"></div>
        <h3 style="margin-top:10px;font-size:14px">${esc(m.name)}</h3>
        <p class="muted" style="font-size:10px;margin:4px 0">${esc(m.note)}</p>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <span class="badge">K ${m.ox.K2O}%</span><span class="badge">Ca ${m.ox.CaO}%</span><span class="badge">Si ${m.ox.SiO2}%</span>
        </div>
      </article>`).join('')}
    </div>
  </main>`;
}

// ═══════════════════════════════════════════
// GLAZE LAB — with inline Stull + benchmark
// ═══════════════════════════════════════════
// ══════════════════════════════════════════════════════
// StullSVG — Stull Chart 完全実装
// 軸: SiO₂ 0–7.2 / Al₂O₃ 0–1.0
// 領域座標は stullChartConfig (config.js) で一元管理
// ══════════════════════════════════════════════════════
function StullSVG(highlightId=null, showBM=true, coneFilter='All',
                  showCrazed=true, showHighestGloss=true, showRatioGuides=false){

  const {w,h,padL,padR,padT,padB} = STULL_VIEW;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const cfg   = stullChartConfig;

  // UMF → SVG 座標変換（この関数内ローカル版 — クランプしない）
  function u2s(si, al){
    return {
      x: padL + (si - cfg.axis.x.min) / (cfg.axis.x.max - cfg.axis.x.min) * plotW,
      y: padT + plotH - (al - cfg.axis.y.min) / (cfg.axis.y.max - cfg.axis.y.min) * plotH
    };
  }
  function ptsToSvg(pts){
    return pts.map(([si,al])=>{ const {x,y}=u2s(si,al); return `${x.toFixed(1)},${y.toFixed(1)}`; }).join(' ');
  }

  // ── グリッド ───────────────────────────────────
  const xTicks=[];
  for(let v=0; v<=7.2+0.001; v+=0.6) xTicks.push(parseFloat(v.toFixed(1)));
  const yTicks=[0.0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.0];

  const gridLines = [
    ...xTicks.map(v=>{ const {x}=u2s(v,0);
      return `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT+plotH}" stroke="rgba(90,90,90,0.15)" stroke-width="0.8"/>`; }),
    ...yTicks.map(v=>{ const {y}=u2s(0,v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL+plotW}" y2="${y.toFixed(1)}" stroke="rgba(90,90,90,0.15)" stroke-width="0.8"/>`; })
  ].join('');

  // ── 表面領域ポリゴン ───────────────────────────
  const regionPolys = Object.entries(cfg.regions).map(([id, reg])=>{
    const pts = ptsToSvg(reg.points);
    const cx = reg.points.reduce((s,[x])=>s+x,0)/reg.points.length;
    const cy = reg.points.reduce((s,[,y])=>s+y,0)/reg.points.length;
    const {x:lx,y:ly} = u2s(cx,cy);
    const textFill = reg.labelColor || '#222';
    const strokeAttr = id==='bright' ? `stroke="#aaa" stroke-width="1"` : '';
    return `
      <polygon id="stull-region-${id}" points="${pts}"
        fill="${reg.fill}" opacity="${reg.opacity}" ${strokeAttr}
        style="cursor:pointer" tabindex="0" role="button"
        aria-label="${reg.labelEn} — ${reg.labelJa}"
        onclick="stullSelectRegion('${id}')"
        onkeydown="if(event.key==='Enter'||event.key===' ')stullSelectRegion('${id}')">
        <title>${reg.labelEn}（${reg.labelJa}）: ${reg.appearance}</title>
      </polygon>
      <text x="${lx.toFixed(1)}" y="${(ly-4).toFixed(1)}"
        text-anchor="middle" class="zone-label"
        fill="${textFill}"
        paint-order="stroke" stroke="${reg.fill}" stroke-width="2.5" stroke-linejoin="round"
        pointer-events="none">${reg.labelEn}</text>
      <text x="${lx.toFixed(1)}" y="${(ly+8).toFixed(1)}"
        text-anchor="middle" class="zone-label-sub"
        fill="${textFill}"
        paint-order="stroke" stroke="${reg.fill}" stroke-width="2"
        pointer-events="none">${reg.labelJa}</text>`;
  }).join('');

  // ── Crazed 斜線オーバーレイ ─────────────────────
  // 表面色を塗り潰さず斜線パターン（defs で pattern 定義）
  const crazedPts = ptsToSvg(cfg.overlays.crazed.points);
  const crazedOverlay = showCrazed ? `
    <defs>
      <pattern id="hatch-crazed" x="0" y="0" width="8" height="8"
        patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(75,75,75,0.45)" stroke-width="1.2"/>
      </pattern>
    </defs>
    <polygon points="${crazedPts}"
      fill="url(#hatch-crazed)" stroke="rgba(60,60,60,0.4)" stroke-width="1"
      stroke-dasharray="none" pointer-events="none" opacity="0.9">
      <title>CRAZED（貫入リスク）: ${cfg.overlays.crazed.meaning}</title>
    </polygon>
    <text x="${(()=>{const c=cfg.overlays.crazed.points;const cx=c.reduce((s,[x])=>s+x,0)/c.length;const cy=c.reduce((s,[,y])=>s+y,0)/c.length;return u2s(cx*0.45,cy*0.55).x.toFixed(1)})()}"
          y="${(()=>{const c=cfg.overlays.crazed.points;const cx=c.reduce((s,[x])=>s+x,0)/c.length;const cy=c.reduce((s,[,y])=>s+y,0)/c.length;return u2s(cx*0.45,cy*0.55).y.toFixed(1)})()}"
      text-anchor="middle" class="zone-label" fill="rgba(50,50,50,0.65)"
      pointer-events="none">CRAZED</text>` : '';

  // ── Highest Gloss 傾向線 ────────────────────────
  const glTrend = cfg.trendLines.highestGloss;
  const glP1 = u2s(...glTrend.points[0]);
  const glP2 = u2s(...glTrend.points[1]);
  const highestGlossLine = showHighestGloss ? `
    <line x1="${glP1.x.toFixed(1)}" y1="${glP1.y.toFixed(1)}"
          x2="${glP2.x.toFixed(1)}" y2="${glP2.y.toFixed(1)}"
      stroke="#555" stroke-width="1.5" stroke-dasharray="6 5"
      pointer-events="none" opacity="0.7">
      <title>HIGHEST GLOSS trend line (${glTrend.labelJa}) — ${glTrend.meaning}</title>
    </line>
    <text x="${((glP1.x+glP2.x)/2).toFixed(1)}" y="${((glP1.y+glP2.y)/2-6).toFixed(1)}"
      text-anchor="middle" class="trend-label" fill="#444"
      transform="rotate(-25,${((glP1.x+glP2.x)/2).toFixed(1)},${((glP1.y+glP2.y)/2-6).toFixed(1)})"
      pointer-events="none">HIGHEST GLOSS</text>` : '';

  // ── 補助比率線 ──────────────────────────────────
  const ratioLines = showRatioGuides ? cfg.ratioGuides.map(g=>{
    const si1=0.5, si2=cfg.axis.x.max;
    const al1=g.eq(si1), al2=g.eq(si2);
    if(al1>cfg.axis.y.max && al2>cfg.axis.y.max) return '';
    const p1=u2s(si1, Math.min(al1, cfg.axis.y.max));
    const p2=u2s(si2, Math.min(al2, cfg.axis.y.max));
    return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}"
               x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
      stroke="${g.color}" stroke-width="1" stroke-dasharray="${g.dash}" opacity="0.7">
      <title>${g.label}: ${g.note}</title></line>
    <text x="${(p2.x-20).toFixed(1)}" y="${(p2.y-4).toFixed(1)}"
      class="trend-label" fill="${g.color}">${g.label}</text>`;
  }).join('') : '';

  // ── ベンチマーク◆点 ──────────────────────────────
  const myPoints  = getStullPoints();
  const bmPoints  = showBM ? getBenchmarkPoints(coneFilter) : [];

  const bmDots = bmPoints.filter(bm=>!bm.outsideChart).map(bm=>{
    const {x,y} = bm.pos;
    const s=7, isHL = highlightId===bm.id;
    return `<g onclick="openGlazePopup('${bm.id}')" style="cursor:pointer" tabindex="0" role="button"
      aria-label="${esc(bm.name)} reference glaze">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isHL?12:9}"
        fill="${bm.color}" opacity="0.2" pointer-events="none"/>
      <polygon points="${x},${(y-s).toFixed(1)} ${(x+s).toFixed(1)},${y} ${x},${(y+s).toFixed(1)} ${(x-s).toFixed(1)},${y}"
        fill="${bm.color}" stroke="#fff" stroke-width="${isHL?3:1.5}"/>
      <title>◆ ${esc(bm.name)} · Cone ${bm.cone} ref · ${classifyStull(bm.umf.SiO2,bm.umf.Al2O3).surface?.labelEn||'?'}</title>
    </g>`;
  }).join('');

  // ── ユーザー釉薬の●点 ─────────────────────────
  const userDots = myPoints.map(pt=>{
    if(pt.outsideChart && !pt.isCurrent) return '';
    if(pt.isCurrent){
      if(!pt.pos) return `<!-- current recipe outside chart -->`;
      const {x,y}=pt.pos;
      const si=pt.umf.SiO2.toFixed(3), al=pt.umf.Al2O3.toFixed(3);
      return `<g style="cursor:default">
        <!-- 外輪 -->
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16"
          fill="rgba(239,83,80,0.18)" pointer-events="none"/>
        <!-- 赤い点 -->
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"
          fill="#EF5350" stroke="#fff" stroke-width="2.5"/>
        <!-- ラベル -->
        <text x="${(x+12).toFixed(1)}" y="${(y+4).toFixed(1)}"
          class="current-dot-label"
          paint-order="stroke" stroke="#fff" stroke-width="2.5" stroke-linejoin="round">
          Current</text>
        <title>Current recipe · SiO₂ ${si} · Al₂O₃ ${al} · ${pt.classification?.surface?.labelEn||'?'}</title>
      </g>`;
    }
    // 保存済み釉薬
    if(!pt.pos) return '';
    const {x,y}=pt.pos;
    const isHL = highlightId===pt.id;
    const fill = pt.classification?.surface?.fill || '#7698aa';
    return `<g onclick="openGlazePopup('${pt.id}')" style="cursor:pointer">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isHL?10:6}"
        fill="${fill}" stroke="#fff" stroke-width="2"/>
      <title>${esc(pt.label)} · SiO₂ ${pt.umf.SiO2.toFixed(3)} · Al₂O₃ ${pt.umf.Al2O3.toFixed(3)} · ${pt.classification?.surface?.labelEn||'?'}</title>
    </g>`;
  }).join('');

  // ── 軸・ティック ────────────────────────────────
  const xTickSvg = xTicks.map(v=>{
    const {x}=u2s(v,0);
    return `<text x="${x.toFixed(1)}" y="${(padT+plotH+15).toFixed(1)}"
      text-anchor="middle" class="tick-label">${v.toFixed(1)}</text>`;
  }).join('');
  const yTickSvg = yTicks.map(v=>{
    const {y}=u2s(0,v);
    return `<text x="${(padL-6).toFixed(1)}" y="${(y+3.5).toFixed(1)}"
      text-anchor="end" class="tick-label">${v.toFixed(1)}</text>`;
  }).join('');

  // ── 組み立て ────────────────────────────────────
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"
    style="width:100%;display:block;background:#fff;border-radius:8px"
    role="img" aria-label="Stull Chart — SiO₂ vs Al₂O₃ UMF">
    <title>Stull Chart (SiO₂ × Al₂O₃ UMF surface tendency map)</title>

    <!-- グリッド -->
    ${gridLines}

    <!-- ① 表面領域（背面） -->
    ${regionPolys}

    <!-- ② Crazed 斜線オーバーレイ（表面色の上に重ねる） -->
    ${crazedOverlay}

    <!-- ③ 補助比率線 -->
    ${ratioLines}

    <!-- ④ Highest Gloss 傾向線 -->
    ${highestGlossLine}

    <!-- ⑤ 軸線 -->
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${(padT+plotH).toFixed(1)}"
      stroke="#292929" stroke-width="1"/>
    <line x1="${padL}" y1="${(padT+plotH).toFixed(1)}"
      x2="${(padL+plotW).toFixed(1)}" y2="${(padT+plotH).toFixed(1)}"
      stroke="#292929" stroke-width="1"/>

    <!-- ⑥ 軸ティック -->
    ${xTickSvg}
    ${yTickSvg}

    <!-- ⑦ 軸ラベル -->
    <text x="${(padL+plotW/2).toFixed(1)}" y="${(h-6).toFixed(1)}"
      text-anchor="middle" class="axis-label">SiO₂ (UMF)</text>
    <text x="12" y="${(padT+plotH/2).toFixed(1)}"
      text-anchor="middle" class="axis-label"
      transform="rotate(-90,12,${(padT+plotH/2).toFixed(1)})">Al₂O₃ (UMF)</text>

    <!-- ⑧ ベンチマーク◆（ユーザー点の下） -->
    ${bmDots}

    <!-- ⑨ ユーザー釉薬●（最前面） -->
    ${userDots}
  </svg>`;
}

// ── Stull Chart 領域クリック → 説明パネル更新 ──────────────────
function stullSelectRegion(id){
  state.stullSelectedRegion = id;
  saveAll();
  render();
}

// ── Stull Chart 説明パネル ─────────────────────────────────────
function StullInfoPanel(currentUmf){
  const cfg = stullChartConfig;
  const sel = state.stullSelectedRegion;
  const cl  = currentUmf ? classifyStull(currentUmf.SiO2, currentUmf.Al2O3) : null;

  // 現在のレシピの分類結果
  const curBlock = cl && !cl.outsideChart ? `
    <div class="stull-cur-block">
      <div class="stull-cur-label">Current recipe position</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
        <div style="width:14px;height:14px;border-radius:3px;background:${cl.surface.fill};border:1px solid #aaa"></div>
        <b style="font-size:13px">${cl.surface.labelEn}</b>
        <span style="font-size:11px;color:var(--muted)">${cl.surface.labelJa}</span>
        ${cl.nearBoundary?'<span class="stull-boundary-badge">Near boundary</span>':''}
      </div>
      <p style="font-size:12px;margin:6px 0 4px">${cl.surface.appearance}</p>
      <p style="font-size:11px;color:var(--muted);margin:0">${cl.surface.meaning}</p>
      ${cl.risks.length>0?`
        <div class="stull-risk-block">
          <div class="stull-risk-label">⚠ Risk overlay also detected</div>
          ${cl.risks.map(r=>`
            <div style="font-size:12px;font-weight:600;margin-top:4px">${r.labelEn}（${r.labelJa}）</div>
            <p style="font-size:11px;color:var(--muted);margin:3px 0">${r.meaning}</p>
            <p style="font-size:11px;color:#9b5b52;margin:0">${r.warning}</p>`).join('')}
        </div>`:''}
    </div>` : cl?.outsideChart ? `
    <div class="stull-cur-block stull-outside">
      <div class="stull-cur-label">Current recipe position</div>
      <b>Outside chart range</b>
      <p style="font-size:11px;color:var(--muted);margin:4px 0">SiO₂ ${currentUmf?.SiO2?.toFixed(3)||'?'} / Al₂O₃ ${currentUmf?.Al2O3?.toFixed(3)||'?'}</p>
      <p style="font-size:11px;color:var(--muted)">${cl.reason}</p>
    </div>` : '';

  // クリック選択領域の詳細
  const allRegions = {...cfg.regions};
  const selData = sel ? allRegions[sel] : null;
  const selBlock = selData ? `
    <div class="stull-sel-block" style="border-left:4px solid ${selData.fill}">
      <div class="stull-sel-header">
        <div style="width:16px;height:16px;border-radius:3px;background:${selData.fill};border:1px solid #aaa"></div>
        <b>${selData.labelEn}</b>
        <span style="font-size:11px;color:var(--muted)">${selData.labelJa}</span>
        <span class="stull-cat-badge ${selData.category}">${selData.category==='immature'?'Immature':'Mature surface candidate'}</span>
      </div>
      <dl class="stull-dl">
        <dt>Expected appearance</dt><dd>${selData.appearance}</dd>
        <dt>Meaning</dt><dd>${selData.meaning}</dd>
        <dt>Risk level</dt><dd>${selData.riskLevel==='warning'?'⚠ Needs attention':'ℹ Reference'}</dd>
      </dl>
    </div>` : `<p class="muted" style="font-size:12px;margin:0">Click a region on the chart to see its description.</p>`;

  // 固定注意事項
  const notInChart = `
    <div class="stull-not-in-chart">
      <b>Not shown as fixed zones (process-dependent defects):</b>
      <div class="stull-defect-list">
        ${[
          ['Crawling（釉縮れ）','Depends on application thickness, drying shrinkage and clay body adhesion'],
          ['Pinholing（ピンホール）','Depends on gas evolution, body, raw materials, firing schedule'],
          ['Blistering（ブリスター）','Depends on gas release timing and glaze viscosity'],
          ['Devitrification（失透・結晶化）','Depends on cooling rate, hold time and nucleation components']
        ].map(([n,d])=>`<div class="stull-defect-row"><span class="stull-defect-name">${n}</span><span class="stull-defect-desc">${d}</span></div>`).join('')}
      </div>
    </div>`;

  // 免責事項
  const disclaimer = `
    <div class="stull-disclaimer">
      Stull Chart shows historical surface tendency and risk reference only.
      Actual results depend on flux balance, firing temperature, cone, atmosphere,
      cooling rate, application thickness, raw material batch and clay body COE match.
      Always verify with test tiles.
    </div>`;

  return `<div class="stull-info-panel">
    <div class="stull-info-cols">
      <div>${curBlock}</div>
      <div>${selBlock}</div>
    </div>
    ${notInChart}
    ${disclaimer}
  </div>`;
}

function GlazePopup(){
  const id=state.activeGlazePopup;
  if(!id) return '';
  // Is it a benchmark?
  const bm=benchmarkGlazes.find(b=>b.id===id);
  if(bm){
    const zone=getStullZone(bm.umf.SiO2,bm.umf.Al2O3);
    const coe=calcCOE(bm.umf);
    return `<div class="popup-overlay" onclick="closeGlazePopup()"><div class="popup-card" onclick="event.stopPropagation()">
      <div class="popup-head">
        <div>
          <div class="eyebrow">BENCHMARK REFERENCE</div>
          <h3>${esc(bm.name)}</h3>
          <span class="badge">${esc(bm.cone)} ref</span>
          <span class="badge" style="background:${zone.color}22;margin-left:6px">${zone.label}</span>
        </div>
        <button class="icon-btn" onclick="closeGlazePopup()">×</button>
      </div>
      <div class="popup-body">
        <p style="font-size:13px;color:var(--muted);margin:0 0 16px">${esc(bm.desc)}</p>
        <div class="seger-formula">
          ${['R2O','RO','R2O3','RO2','R2O5'].map((g,i)=>{
            const groups={R2O:[['K₂O','K2O'],['Na₂O','Na2O']],RO:[['CaO','CaO'],['MgO','MgO']],R2O3:[['Al₂O₃','Al2O3'],['Fe₂O₃','Fe2O3']],RO2:[['SiO₂','SiO2']],R2O5:[['P₂O₅','P2O5']]};
            const entries=groups[g];
            return `${i>0?`<div class="seger-arrow">${i===2?': 1 :':':'}</div>`:''}
            <div class="seger-group"><div class="seger-label">${g.replace('2','₂').replace('3','₃')}</div>
            ${entries.map(([label,key])=>`<div class="seger-val">${label} ${(bm.umf[key]||0).toFixed(3)}</div>`).join('')}
            </div>`;
          }).join('')}
        </div>
        <table class="table chem-table" style="margin-top:14px">
          <thead><tr><th>Oxide</th><th>UMF</th><th>Role</th></tr></thead>
          <tbody>${oxideKeys.map(k=>`<tr><td>${k}</td><td style="font-family:'DM Mono',monospace">${(bm.umf[k]||0).toFixed(3)}</td><td><span class="role">${oxideRoles[k][0]}</span></td></tr>`).join('')}</tbody>
        </table>
        <div style="margin-top:10px;font-size:11px;color:var(--muted)">COE ≈ ${coe.toFixed(1)} ×10⁻⁷/°C (estimated from UMF)</div>
      </div>
    </div></div>`;
  }

  // User glaze popup
  const g=glazeById(id);
  if(!g) return '';
  const r=calcRecipe(g.recipe);
  const pred=predictGlaze(r);
  const cone=g.cone.replace('Cone ','');
  const ranges=checkTargetRanges(r.umf,cone);
  const nearest=findNearestBenchmark(r.umf,g.cone);

  return `<div class="popup-overlay" onclick="closeGlazePopup()"><div class="popup-card" onclick="event.stopPropagation()">
    <div class="popup-head">
      <div>
        <div class="eyebrow">GLAZE DETAIL</div><h3>${esc(g.name)}</h3>
        <span class="badge">${esc(g.cone)} · ${esc(g.atmosphere)}</span>
        <span class="badge" style="background:${pred.zone.color}22;border-color:${pred.zone.color};margin-left:6px">${pred.zone.label}</span>
      </div>
      <button class="icon-btn" onclick="closeGlazePopup()">×</button>
    </div>
    <div class="popup-body">
      <div class="seger-formula">
        ${[['R₂O','R2O',[['K₂O','K2O'],['Na₂O','Na2O']]],['RO','RO',[['CaO','CaO'],['MgO','MgO']]],['R₂O₃','R2O3',[['Al₂O₃','Al2O3'],['Fe₂O₃','Fe2O3']]],['RO₂','RO2',[['SiO₂','SiO2']]],['R₂O₅','R2O5',[['P₂O₅','P2O5']]]].map(([label,key,entries],i)=>`
          ${i===2?'<div class="seger-arrow">: 1 :</div>':i>0?'<div class="seger-plus">+</div>':''}
          <div class="seger-group"><div class="seger-label">${label}</div>
            ${entries.map(([el,k])=>`<div class="seger-val">${el} ${r.umf[k].toFixed(3)}</div>`).join('')}
            <div class="seger-sum">Σ ${r.seger[key].toFixed(3)}</div>
          </div>`).join('')}
      </div>
      <div class="popup-grid">
        <div>
          <h4>UMF vs Target (${g.cone})</h4>
          <table class="table chem-table">
            <thead><tr><th>Oxide</th><th>UMF</th><th>Target</th><th></th></tr></thead>
            <tbody>${oxideKeys.filter(k=>oxideTargetRanges[cone]?.[k]).map(k=>{
              const tr=oxideTargetRanges[cone]?.[k];
              const st=ranges[k];
              const col=st==='ok'?'#5a9068':st==='low'?'#9b7a52':'#9b5b52';
              return `<tr><td>${k}</td><td style="font-family:'DM Mono',monospace">${r.umf[k].toFixed(3)}</td>
                <td style="font-family:'DM Mono',monospace;color:var(--muted)">${tr?tr[0]+' – '+tr[1]:'—'}</td>
                <td style="color:${col}">${st==='ok'?'●':'○'} ${st}</td></tr>`;
            }).join('')}</tbody>
          </table>
        </div>
        <div>
          <h4>Key metrics</h4>
          <div class="metric-grid">
            <div class="metric-card"><div class="stat-label">Si:Al</div><div class="stat-value">${r.ratio.toFixed(2)}</div></div>
            <div class="metric-card"><div class="stat-label">COE ×10⁻⁷</div><div class="stat-value">${pred.coe.toFixed(1)}</div></div>
          </div>
          ${nearest?`<div class="nearest-box" style="margin-top:12px">
            <div class="nearest-label">Nearest benchmark</div>
            <div class="nearest-name" style="color:${nearest.glaze.color}">${esc(nearest.glaze.name)}</div>
            <div class="nearest-sim">${nearest.similarity}% similar</div>
            ${Object.entries(nearest.diffs).filter(([,d])=>d.dir!=='similar').slice(0,3).map(([k,d])=>`
              <div style="font-size:10px;color:var(--muted)">↑ ${d.dir==='higher'?'Higher':'Lower'} ${k} than typical ${esc(nearest.glaze.name)}</div>`).join('')}
          </div>`:''}
          <h4 style="margin-top:14px">Recipe</h4>
          <div class="recipe-mini">${g.recipe.map(([n,p])=>`<span>${esc(n)} <b>${p}%</b></span>`).join('')}</div>
          <div style="display:flex;gap:8px;margin-top:14px">
            <button class="primary" onclick="loadGlaze('${g.id}');closeGlazePopup()">Load into editor</button>
            <button class="secondary danger" onclick="deleteGlaze('${g.id}');closeGlazePopup()">Delete</button>
          </div>
        </div>
      </div>
    </div>
  </div></div>`;
}

// ── Indicator header (metric label + purpose) ──
function IndicatorHeader(label, purpose, tag=''){
  return `<div class="indicator-header">
    <div class="indicator-label">${label}${tag?` <span class="indicator-tag">${tag}</span>`:''}</div>
    <div class="indicator-purpose">${purpose}</div>
  </div>`;
}

// ── Traffic-light signal ──────────────────
function Signal(status, label){
  const col = status==='ok'?'#5a9068' : status==='warn'?'#c7a55c' : '#9b5b52';
  const icon= status==='ok'?'●' : status==='warn'?'◐' : '○';
  return `<span class="signal" style="color:${col}">${icon} ${label}</span>`;
}

// ── Multi-angle summary bar ───────────────
function SummaryBar(r, pred, ranges, nearest, cone){
  const rangeOks   = Object.values(ranges).filter(v=>v==='ok').length;
  const rangeTotal = Object.keys(ranges).length;
  const limitStatus= rangeOks===rangeTotal?'ok': rangeOks>=rangeTotal*0.7?'warn':'bad';

  const coe=pred.coe;
  const coeStatus = coe>=50&&coe<=70?'ok': coe>=40&&coe<=80?'warn':'bad';

  const stullStatus = ['bright','semiMatte','matte'].includes(pred.zone.id)?'ok':
                      ['underfired','unfused'].includes(pred.zone.id)?'warn':'bad';

  const bmStatus = !nearest?'warn': nearest.similarity>=70?'ok': nearest.similarity>=40?'warn':'bad';

  const signals=[
    {label:'Limit Formula',  sub:`${rangeOks}/${rangeTotal} in range`, status:limitStatus},
    {label:'COE',             sub:`${coe.toFixed(1)} ×10⁻⁷`,          status:coeStatus},
    {label:'Stull Chart',    sub:pred.zone.label,                       status:stullStatus},
    {label:'Benchmark match',sub:nearest?`${nearest.similarity}% — ${nearest.glaze.name}`:'—', status:bmStatus}
  ];

  const overallBad  = signals.filter(s=>s.status==='bad').length;
  const overallWarn = signals.filter(s=>s.status==='warn').length;
  const overallMsg  = overallBad>=2 ? 'Multiple issues detected — review analysis panels below'
                    : overallBad===1 ? 'One area needs attention'
                    : overallWarn>=2 ? 'Within range but check warnings'
                    : 'All indicators within expected range';
  const overallColor= overallBad>=2?'#9b5b52': overallBad===1||overallWarn>=2?'#c7a55c':'#5a9068';

  return `<div class="summary-bar">
    <div class="summary-overall" style="border-left:4px solid ${overallColor}">
      <div class="summary-overall-label" style="color:${overallColor}">Overall assessment</div>
      <div class="summary-overall-msg">${overallMsg}</div>
      <div class="summary-disclaimer">Based on simplified models. Always verify with test tiles.</div>
    </div>
    <div class="summary-signals">
      ${signals.map(s=>{
        const c=s.status==='ok'?'#5a9068':s.status==='warn'?'#c7a55c':'#9b5b52';
        const ic=s.status==='ok'?'●':s.status==='warn'?'◐':'○';
        return `<div class="summary-signal-cell">
          <div class="signal-icon" style="color:${c}">${ic}</div>
          <div class="signal-label">${s.label}</div>
          <div class="signal-sub" style="color:${c}">${s.sub}</div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function RecipeRows(){
  const raw=buildRawMaterials();
  return state.recipe.map((row,i)=>`
    <div class="recipe-row">
      <select onchange="state.recipe[${i}][0]=this.value;saveAll();render()">${Object.keys(raw).map(n=>`<option ${n===row[0]?'selected':''}>${esc(n)}</option>`).join('')}</select>
      <input type="number" min="0" max="100" step="0.1" value="${row[1]}" onchange="state.recipe[${i}][1]=parseFloat(this.value)||0;saveAll();render()">
      <button class="remove" onclick="state.recipe.splice(${i},1);saveAll();render()">×</button>
    </div>`).join('');
}

function Glaze(){
  const r       = calcRecipe();
  const pred    = predictGlaze(r);
  const cone    = state.cone;
  const ranges  = checkTargetRanges(r.umf, cone);
  const nearest = findNearestBenchmark(r.umf, `Cone ${cone}`);
  const totalOk = Math.abs(r.total-100)<0.5;
  const showBM  = state.showBenchmarks!==false;
  const coneFilter = state.benchmarkConeFilter||'All';
  const coe = pred.coe;
  const coeStatus = coe>=50&&coe<=70?'ok': coe>=40&&coe<=80?'warn':'bad';
  const coeCol    = coeStatus==='ok'?'#5a9068':coeStatus==='warn'?'#c7a55c':'#9b5b52';

  return `${GlazePopup()}<main class="page">
    <div class="page-title">
      <div><div class="eyebrow">Glaze Lab</div><h2>Glaze designer &amp; multi-angle analysis</h2></div>
    </div>

    <!-- ── Two-column top: Recipe | Summary + Seger ── -->
    <div class="glaze-main-grid">

      <!-- LEFT: Recipe editor (fixed position) -->
      <div>
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h3>Recipe</h3>
            <div class="total-indicator ${totalOk?'total-ok':'total-warn'}">Total: ${r.total.toFixed(1)}%${!totalOk?' ⚠':'✓'}</div>
          </div>
          <div class="recipe-note">Enter batch weight %. All ingredients should sum to 100%.</div>
          ${r.unknown?.length?`<div class="notice" style="color:#9b5b52">⚠ Unknown ingredient (ignored in calculation): ${r.unknown.map(esc).join(', ')}</div>`:''}
          ${!r.fluxMoles?`<div class="notice" style="color:#9b5b52">⚠ No flux oxides (CaO/MgO/K₂O/Na₂O) — UMF cannot be calculated.</div>`:''}
          ${RecipeRows()}
          <button class="secondary" style="margin-top:6px" onclick="state.recipe.push(['Silica',10]);saveAll();render()">＋ Ingredient</button>

          <!-- Batch Calculator (Glazy-style) -->
          <div class="batch-calc-block">
            <div class="batch-calc-label">Batch calculator</div>
            <div class="batch-calc-row">
              <input id="batch-size" type="number" min="1" value="${state.batchSize||100}"
                onchange="state.batchSize=Math.max(1,parseFloat(this.value)||100);saveAll();render()"
                class="batch-size-input">
              <span class="batch-calc-unit">g</span>
            </div>
            <div class="batch-calc-results">
              ${state.recipe.map(([name,pct])=>{
                const g = r.total>0 ? ((parseFloat(pct)||0)/r.total)*(state.batchSize||100) : 0;
                return `<div class="batch-row">
                  <span class="batch-name">${esc(name)}</span>
                  <span class="batch-g">${g.toFixed(1)} g</span>
                </div>`;
              }).join('')}
              <div class="batch-row batch-total">
                <span class="batch-name">Total</span>
                <span class="batch-g">${(state.batchSize||100).toFixed(1)} g</span>
              </div>
            </div>
          </div>

          <!-- R₂O:RO ratio (Glazy feature) -->
          ${(()=>{
            const r2o = r.seger.R2O;
            const ro  = r.seger.RO;
            const tot = r2o + ro;
            const r2oPct = tot>0 ? r2o/tot*100 : 0;
            const roPct  = tot>0 ? ro/tot*100  : 0;
            // R₂O:RO = 0.3:0.7 is Stull original reference
            const isBalanced = r2oPct >= 20 && r2oPct <= 45;
            const col = isBalanced?'#5a9068':'#c7a55c';
            return `<div class="r2oro-block">
              <div class="r2oro-label">R₂O:RO flux ratio
                <span class="r2oro-note">Stull reference: 0.3 R₂O : 0.7 RO</span>
              </div>
              <div class="r2oro-bar-wrap">
                <div class="r2oro-bar">
                  <div class="r2oro-fill r2o" style="width:${r2oPct.toFixed(1)}%"></div>
                  <div class="r2oro-fill ro"  style="width:${roPct.toFixed(1)}%"></div>
                </div>
                <div class="r2oro-vals">
                  <span style="color:#c7a55c">R₂O ${r2o.toFixed(3)} (${r2oPct.toFixed(0)}%)</span>
                  <span style="color:#7698aa">RO ${ro.toFixed(3)} (${roPct.toFixed(0)}%)</span>
                </div>
              </div>
              <div style="font-size:10px;color:${col};margin-top:4px">
                ${isBalanced?'Within typical mid-fire range':'Check flux balance — affects stability and COE'}
              </div>
            </div>`;
          })()}

          <div class="form-row" style="margin-top:12px">
            <div class="field"><label>Cone</label>
              <select onchange="state.cone=this.value;saveAll();render()">
                <option value="06" ${state.cone==='06'?'selected':''}>Cone 06</option>
                <option value="6"  ${state.cone==='6' ?'selected':''}>Cone 6</option>
                <option value="10" ${state.cone==='10'?'selected':''}>Cone 10</option>
              </select></div>
            <div class="field"><label>Atmosphere</label>
              <select onchange="state.atmosphere=this.value;saveAll()">
                <option ${state.atmosphere==='Oxidation'?'selected':''}>Oxidation</option>
                <option ${state.atmosphere==='Reduction'?'selected':''}>Reduction</option>
                <option ${state.atmosphere==='Neutral'?'selected':''}>Neutral</option>
              </select></div>
          </div>
          <button class="primary" style="margin-top:6px;width:100%" onclick="saveGlaze()">Save glaze →</button>
        </div>
      </div>

      <!-- RIGHT: Analysis panels stacked -->
      <div class="analysis-stack">

        <!-- 1. Overall summary (always first) -->
        ${SummaryBar(r, pred, ranges, nearest, cone)}

        <!-- 2. Seger / UMF Formula -->
        <div class="panel analysis-panel">
          ${IndicatorHeader(
            'Seger Formula (UMF)',
            'Converts batch wt% to molar ratios so different recipes can be directly compared. Flux group (RO + R₂O) is normalized to 1.000.',
            'Comparison'
          )}
          <div class="seger-formula compact">
            ${[['R₂O','R2O',[['K₂O','K2O'],['Na₂O','Na2O']]],
               ['RO', 'RO', [['CaO','CaO'],['MgO','MgO']]],
               ['R₂O₃','R2O3',[['Al₂O₃','Al2O3'],['Fe₂O₃','Fe2O3']]],
               ['RO₂','RO2',[['SiO₂','SiO2']]],['R₂O₅','R2O5',[['P₂O₅','P2O5']]]
              ].map(([label,key,entries],i)=>`
              ${i===2?'<div class="seger-arrow">: 1 :</div>':i>0?'<div class="seger-plus">+</div>':''}
              <div class="seger-group">
                <div class="seger-label">${label}</div>
                ${entries.map(([el,k])=>`<div class="seger-val">${el} ${r.umf[k].toFixed(3)}</div>`).join('')}
                <div class="seger-sum">= ${r.seger[key].toFixed(3)}</div>
              </div>`).join('')}
          </div>
          <div class="umf-note">Si:Al ratio: <b>${r.ratio.toFixed(2)}</b> &nbsp;·&nbsp; Higher Si:Al → glossier surface tendency</div>
        </div>

        <!-- 3. Limit Formula -->
        <div class="panel analysis-panel">
          ${IndicatorHeader(
            'Limit Formula',
            'Recommended UMF ranges for this cone temperature (Digitalfire / Currie reference). Values outside range may cause crawling, crazing, underfiring or excessive flow.',
            'Stability check'
          )}
          <table class="table chem-table limit-table">
            <thead>
              <tr>
                <th>Oxide</th>
                <th>Role</th>
                <th>Your UMF</th>
                <th>Limit (C${esc(cone)})</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${oxideKeys.map(k=>{
                const tr  = oxideTargetRanges[cone]?.[k];
                const st  = ranges[k];
                const col = st==='ok'?'#5a9068':st==='low'?'#9b7a52':'#9b5b52';
                const msg = !tr?'—':st==='ok'?'In range':st==='low'?'↓ Below':'↑ Above';
                return `<tr>
                  <td><b>${k}</b></td>
                  <td style="font-size:10px;color:var(--muted)">${oxideRoles[k][0]}</td>
                  <td style="font-family:'DM Mono',monospace">${r.umf[k].toFixed(3)}</td>
                  <td style="font-family:'DM Mono',monospace;color:var(--muted);font-size:11px">${tr?tr[0]+' – '+tr[1]:'—'}</td>
                  <td style="color:${col};font-weight:500;font-size:11px">${msg}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="analysis-note">Limit values are reference ranges, not hard boundaries. Context, clay body and application thickness all affect the result.</div>
        </div>

        <!-- 4. COE -->
        <div class="panel analysis-panel">
          ${IndicatorHeader(
            'COE — Coefficient of Thermal Expansion',
            'Indicates how much the glaze expands and contracts during firing. Must match the clay body to avoid crazing (glaze too high) or shivering (glaze too low).',
            'Clay compatibility'
          )}
          <div class="coe-display">
            <div class="coe-value" style="color:${coeCol}">${coe.toFixed(1)}</div>
            <div class="coe-unit">×10⁻⁷ / °C</div>
            <div class="coe-status" style="color:${coeCol}">
              ${coeStatus==='ok'?'Within typical stoneware range (50–70)':
                coeStatus==='warn'?'Slightly outside typical range — check clay body spec':'Outside normal range — crazing or shivering risk'}
            </div>
          </div>
          <div class="coe-gauge-wrap">
            <div class="coe-gauge-track">
              <div class="coe-gauge-zone" style="left:0%;width:30%;background:#b07a6a22" title="Shivering risk"></div>
              <div class="coe-gauge-zone" style="left:30%;width:40%;background:#5a906822" title="Typical stoneware"></div>
              <div class="coe-gauge-zone" style="left:70%;width:30%;background:#9b5b5222" title="Crazing risk"></div>
              <div class="coe-gauge-dot" style="left:${Math.max(2,Math.min(98,(coe-30)/60*100)).toFixed(1)}%;background:${coeCol}"></div>
            </div>
            <div class="coe-gauge-labels">
              <span>30 — Shivering risk</span>
              <span style="text-align:center">50–70 Typical stoneware</span>
              <span style="text-align:right">90+ Crazing risk</span>
            </div>
          </div>
          <div class="coe-breakdown">
            ${oxideKeys.filter(k=>coeCoefficients[k]!==0&&r.umf[k]>0.001).map(k=>{
              const contrib=coeContribution(r.umf,k);
              const pct=coe?Math.abs(contrib/coe*100):0;
              return `<div class="coe-row">
                <span class="coe-oxide">${k}</span>
                <span class="coe-contrib" style="color:${contrib>0?'#9b5b52':'#5a9068'}">${contrib>0?'+':''}${contrib.toFixed(2)}</span>
                <div class="coe-bar-wrap"><div style="width:${pct.toFixed(0)}%;height:6px;background:${contrib>0?'#b07a6a':'#7698aa'};border-radius:3px"></div></div>
              </div>`;
            }).join('')}
          </div>
          <div class="analysis-note">Calculated via Eppler coefficients. Actual COE depends on cooling rate and crystallisation.</div>
        </div>

      </div><!-- /analysis-stack -->
    </div><!-- /glaze-main-grid -->

    <!-- ── Stull Chart ── -->
    <section class="section">
      <div class="section-head">
        <div>
          ${IndicatorHeader(
            'Stull Chart',
            'Historical SiO₂ × Al₂O₃ UMF surface tendency map. One indicator among several — use alongside Limit Formula and COE. Click any region or point for details.',
            'Surface tendency'
          )}
          <p class="muted" style="margin-top:4px;font-size:12px">
            ● red = current recipe &nbsp;·&nbsp; ● coloured = your saved glazes &nbsp;·&nbsp; ◆ = reference glazes (click)
          </p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label class="stull-ctrl-label">
            <input type="checkbox" ${showBM?'checked':''} onchange="state.showBenchmarks=this.checked;saveAll();render()">
            References
          </label>
          <label class="stull-ctrl-label">
            <input type="checkbox" ${state.showCrazed!==false?'checked':''} onchange="state.showCrazed=this.checked;saveAll();render()">
            Crazed overlay
          </label>
          <label class="stull-ctrl-label">
            <input type="checkbox" ${state.showHighestGloss!==false?'checked':''} onchange="state.showHighestGloss=this.checked;saveAll();render()">
            Highest Gloss line
          </label>
          <label class="stull-ctrl-label">
            <input type="checkbox" ${state.showRatioGuides===true?'checked':''} onchange="state.showRatioGuides=this.checked;saveAll();render()">
            Si:Al guides
          </label>
          <select class="stull-ctrl-select"
            onchange="state.benchmarkConeFilter=this.value;saveAll();render()">
            <option value="All" ${coneFilter==='All'?'selected':''}>All cones</option>
            <option value="Cone 6"  ${coneFilter==='Cone 6' ?'selected':''}>Cone 6</option>
            <option value="Cone 10" ${coneFilter==='Cone 10'?'selected':''}>Cone 10</option>
            <option value="Cone 06" ${coneFilter==='Cone 06'?'selected':''}>Cone 06</option>
          </select>
        </div>
      </div>
      <div class="panel stull-full-panel">
        <!-- チャート本体 -->
        <div class="stull-chart-wrap">
          ${StullSVG(null, showBM, coneFilter,
            state.showCrazed!==false,
            state.showHighestGloss!==false,
            state.showRatioGuides===true)}
        </div>
        <!-- 説明パネル（クリックで更新） -->
        ${StullInfoPanel(r.umf)}
      </div>
    </section>

    <!-- ── Benchmark comparison ── -->
    <section class="section">
      <div class="section-head">
        <div>
          ${IndicatorHeader(
            'Reference glaze comparison',
            'Finds the closest known glaze type by UMF distance (SiO₂, Al₂O₃, CaO, K₂O, Na₂O, MgO). Useful for understanding where your recipe sits relative to established glazes.',
            'Context'
          )}
        </div>
      </div>
      <div class="panel">
        ${nearest?`
          <div class="bm-compare-grid">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <div style="width:16px;height:16px;border-radius:3px;background:${nearest.glaze.color}"></div>
                <div>
                  <div style="font-size:15px;font-weight:600">${esc(nearest.glaze.name)}</div>
                  <div style="font-size:11px;color:var(--muted)">Cone ${nearest.glaze.cone} · ${benchmarkClusters[nearest.glaze.cluster]?.label||''}</div>
                </div>
                <div style="margin-left:auto;font-size:20px;font-family:'Playfair Display',serif;color:${nearest.similarity>=70?'#5a9068':nearest.similarity>=40?'#c7a55c':'#9b5b52'}">${nearest.similarity}%</div>
              </div>
              <p style="font-size:12px;color:var(--muted);margin:0 0 12px">${esc(nearest.glaze.desc)}</p>
              <div style="font-size:12px;font-weight:600;margin-bottom:6px">Differences from this reference:</div>
              ${Object.entries(nearest.diffs).map(([k,d])=>`
                <div class="bm-diff-row">
                  <span class="bm-diff-oxide">${k}</span>
                  <span class="bm-diff-arrow" style="color:${d.dir==='higher'?'#9b5b52':d.dir==='lower'?'#5a7a9a':'var(--muted)'}">
                    ${d.dir==='higher'?'↑ Higher':d.dir==='lower'?'↓ Lower':'→ Similar'}
                  </span>
                  <span class="bm-diff-val muted">(Δ${d.val>0?'+':''}${d.val.toFixed(3)})</span>
                  <span class="bm-diff-meaning muted">${
                    k==='SiO2'  ?(d.dir==='higher'?'→ harder, less melted':'→ softer, more melted'):
                    k==='Al2O3' ?(d.dir==='higher'?'→ more matte':'→ less matte'):
                    k==='CaO'   ?(d.dir==='higher'?'→ more flux':'→ less flux'):
                    k==='K2O'||k==='Na2O'?(d.dir==='higher'?'→ stronger flux':'→ weaker flux'):''
                  }</span>
                </div>`).join('')}
              <button class="secondary" style="margin-top:12px;font-size:11px" onclick="openGlazePopup('${nearest.glaze.id}')">View reference UMF →</button>
            </div>
            <div>
              <div style="font-size:12px;font-weight:600;margin-bottom:8px">UMF side-by-side</div>
              <table class="table" style="font-size:11px">
                <thead><tr><th>Oxide</th><th>Your recipe</th><th>${esc(nearest.glaze.name)}</th><th>Δ</th></tr></thead>
                <tbody>${oxideKeys.map(k=>{
                  const mine=(r.umf[k]||0);
                  const ref=(nearest.glaze.umf[k]||0);
                  const delta=mine-ref;
                  const col=Math.abs(delta)<0.01?'var(--muted)':delta>0?'#9b5b52':'#5a7a9a';
                  return `<tr>
                    <td>${k}</td>
                    <td style="font-family:'DM Mono',monospace">${mine.toFixed(3)}</td>
                    <td style="font-family:'DM Mono',monospace;color:var(--muted)">${ref.toFixed(3)}</td>
                    <td style="font-family:'DM Mono',monospace;color:${col}">${Math.abs(delta)<0.001?'—':(delta>0?'+':'')+delta.toFixed(3)}</td>
                  </tr>`;
                }).join('')}</tbody>
              </table>
            </div>
          </div>`
        :'<p class="muted">No benchmark found for this cone.</p>'}
      </div>
    </section>

    <!-- ── Sensitivity analysis ── -->
    <section class="section">
      <div class="section-head">
        <div>
          ${IndicatorHeader(
            'Sensitivity analysis',
            'Shows predicted UMF change if each ingredient is increased by +5 wt%. Use this to plan adjustments before mixing — e.g. which ingredient to add more of to raise SiO₂.',
            'Adjustment planning'
          )}
        </div>
      </div>
      <div class="panel" style="overflow-x:auto">
        <table class="table" style="min-width:600px">
          <thead><tr><th>If +5% →</th>${oxideKeys.map(k=>`<th title="${oxideRoles[k][0]}">${k}</th>`).join('')}</tr></thead>
          <tbody>${sensitivityAnalysis().map(({name,deltaUMF})=>`<tr>
            <td style="font-size:12px;font-weight:500">${esc(name)}</td>
            ${oxideKeys.map(k=>{
              const v=deltaUMF[k];
              const abs=Math.abs(v);
              const col=abs<0.005?'var(--muted)':v>0?'#5a9068':'#9b5b52';
              return `<td style="font-family:'DM Mono',monospace;font-size:11px;color:${col};text-align:right">${abs<0.001?'—':(v>0?'+':'')+v.toFixed(3)}</td>`;
            }).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <p class="analysis-note">Green = increase, red = decrease. Hover column headers for oxide role.</p>
      </div>
    </section>

    <!-- ── Saved glazes ── -->
    <section class="section">
      <div class="section-head"><div><div class="eyebrow">SAVED GLAZES</div><h2>Your glaze library</h2></div></div>
      ${glazes.length===0?'<div class="panel">No glazes saved yet. Design one above and click Save.</div>':glazes.map(GlazeCard).join('')}
    </section>
  </main>`;
}

function GlazeCard(g){
  const r=calcRecipe(g.recipe);
  const pred=predictGlaze(r);
  const nearest=findNearestBenchmark(r.umf,g.cone);
  const cone=g.cone.replace('Cone ','');
  const ranges=checkTargetRanges(r.umf,cone);
  const rangeOks=Object.values(ranges).filter(v=>v==='ok').length;
  const rangeTotal=Object.keys(ranges).length;
  return `<div class="panel glaze-saved">
    <div>
      <span class="badge">${esc(g.cone)} · ${esc(g.atmosphere)}</span>
      <span class="badge" style="background:${pred.zone.color}22;margin-left:4px">${pred.zone.label}</span>
      <h3 style="margin-top:6px">${esc(g.name)}</h3>
      <p class="muted" style="font-size:10px">${esc(g.date)} · ${esc(g.notes||'')}</p>
    </div>
    <div>
      <div class="recipe-mini">${g.recipe.map(([n,p])=>`<span>${esc(n)} <b>${p}%</b></span>`).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:5px;font-size:11px;flex-wrap:wrap">
        <span class="muted">Si:Al ${r.ratio.toFixed(2)}</span>
        <span class="muted">COE ${pred.coe.toFixed(1)}</span>
        <span class="muted">Limit ${rangeOks}/${rangeTotal}</span>
        ${nearest?`<span class="muted">≈ ${esc(nearest.glaze.name)} ${nearest.similarity}%</span>`:''}
      </div>
    </div>
    <div class="glaze-actions">
      <button class="secondary" onclick="openGlazePopup('${g.id}')">Details</button>
      <button class="secondary" onclick="loadGlaze('${g.id}')">Load</button>
      <button class="secondary danger" onclick="deleteGlaze('${g.id}')">×</button>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════
// EXPERIMENTS — Lab Notebook style
// ═══════════════════════════════════════════
function Experiments(){
  const statusFilter=state.experimentStatus||'All';
  const filtered=experiments.filter(e=>
    (state.experimentFilter==='All'||e.materialId===state.experimentFilter)&&
    (statusFilter==='All'||e.status===statusFilter));
  const editing=experiments.find(e=>e.id===state.editingExperiment);
  return `<main class="page">
    <div class="page-title">
      <div><div class="eyebrow">Experiments</div><h2>Firing log</h2></div>
      <div class="page-actions"><button class="primary" onclick="openExperimentForm()">＋ New</button></div>
    </div>
    <div class="toolbar" style="flex-wrap:wrap;gap:8px">
      <div class="tabs">
        <button class="tab ${state.experimentFilter==='All'?'active':''}" onclick="state.experimentFilter='All';saveAll();render()">All <span>${experiments.length}</span></button>
        ${materials.map(m=>`<button class="tab ${state.experimentFilter===m.id?'active':''}" onclick="state.experimentFilter='${m.id}';saveAll();render()">${esc(m.name)} <span>${experiments.filter(e=>e.materialId===m.id).length}</span></button>`).join('')}
      </div>
      <div class="tabs">
        <button class="tab ${statusFilter==='All'?'active':''}" onclick="state.experimentStatus='All';saveAll();render()">All status</button>
        ${experimentStatuses.map(s=>`<button class="tab ${statusFilter===s?'active':''}" onclick="state.experimentStatus='${s}';saveAll();render()">${s} <span>${experiments.filter(e=>e.status===s).length}</span></button>`).join('')}
      </div>
    </div>
    ${state.showExperimentForm?ExperimentForm(editing):''}
    <div class="notebook-list">
      ${filtered.map(ExperimentRow).join('')}
      ${filtered.length===0?'<div class="empty panel">No experiments match this filter.</div>':''}
    </div>
  </main>`;
}

function ExperimentRow(e){
  const m=materialById(e.materialId);
  const g=glazeById(e.glazeId);
  const prevExp=e.previousExpId?expById(e.previousExpId):null;
  const diff=prevExp&&g?experimentDiff(prevExp,e):null;

  return `<article class="notebook-row">
    <!-- Left: photo + ID -->
    <div class="nb-left">
      ${e.photo?`<img src="${e.photo}" class="nb-photo">`:`<div class="nb-tile ${esc(e.photoClass||'tile')}"></div>`}
      <div class="nb-code">${esc(e.sampleCode||e.id)}</div>
      ${StatusBadge(e.status||'—')}
    </div>

    <!-- Center: main content -->
    <div class="nb-body">
      <div class="nb-head">
        <h3 class="nb-title">${esc(e.title)}</h3>
        <span class="nb-date">${esc(e.date)}</span>
      </div>
      <div class="nb-meta">
        <span>${esc(e.cone)} · ${esc(e.atmosphere)}</span>
        ${e.kiln?`<span>Kiln: ${esc(e.kiln)}</span>`:''}
        ${e.clayBody?`<span>Clay: ${esc(e.clayBody)}</span>`:''}
        ${e.glazeThickness?`<span>Thickness: ${esc(e.glazeThickness)}</span>`:''}
        ${e.batchId?`<span>Batch: ${esc(e.batchId)}</span>`:''}
      </div>

      ${g?`<div class="nb-glaze">
        <span class="nb-glaze-label">Glaze: ${esc(g.name)}</span>
        <span class="nb-glaze-recipe">${g.recipe.map(([n,p])=>`${n} ${p}%`).join(' · ')}</span>
      </div>`:''}

      ${e.result?`<div class="nb-result"><span class="nb-section-label">Result</span> ${esc(e.result)}</div>`:''}
      ${e.next?`<div class="nb-next"><span class="nb-section-label">→ Next</span> ${esc(e.next)}</div>`:''}

      <!-- Scores -->
      ${Object.values(e.scores||{}).some(v=>v>0)?`
        <div class="nb-scores">
          ${Object.entries(scoreLabels).map(([k,l])=>e.scores?.[k]>0?`
            <div class="nb-score-item">
              <span class="nb-score-label">${l}</span>
              ${ScoreBar(e.scores[k])}
              <span class="nb-score-num">${e.scores[k]}/5</span>
            </div>`:''
          ).join('')}
        </div>`:''}

      <!-- Diff from previous -->
      ${diff?`<div class="nb-diff">
        <span class="nb-section-label">Δ vs ${esc(prevExp.sampleCode||prevExp.title)}</span>
        ${oxideKeys.filter(k=>Math.abs(diff.delta[k])>0.01).map(k=>`
          <span class="diff-chip ${diff.delta[k]>0?'diff-up':'diff-down'}">
            ${k} ${diff.delta[k]>0?'+':''}${diff.delta[k].toFixed(3)}
          </span>`).join('')}
      </div>`:''}

      <!-- Firing conditions (expandable) -->
      ${e.firingSchedule||e.coolingSchedule||e.soakTime?`
        <details class="nb-details">
          <summary>Firing conditions</summary>
          <div class="nb-conditions">
            ${e.soakTime?`<div><b>Soak:</b> ${esc(e.soakTime)}</div>`:''}
            ${e.firingSchedule?`<div><b>Firing:</b> ${esc(e.firingSchedule)}</div>`:''}
            ${e.coolingSchedule?`<div><b>Cooling:</b> ${esc(e.coolingSchedule)}</div>`:''}
          </div>
        </details>`:''}
    </div>

    <!-- Right: actions -->
    <div class="nb-actions">
      <button class="secondary" onclick="editExperiment('${e.id}')">Edit</button>
      <button class="secondary danger" onclick="deleteExperiment('${e.id}')">×</button>
    </div>
  </article>`;
}

function ExperimentForm(e){
  const mat=e?materialById(e.materialId):materialById(state.material);
  const sc=e?.scores||{gloss:0,transparency:0,running:0,pinhole:0,crazing:0,crystal:0};
  return `<div class="panel editor-panel">
    <div class="editor-head">
      <div><div class="eyebrow">${e?'EDIT':'NEW'}</div><h3>${e?'Edit experiment':'New experiment'}</h3></div>
      <button class="icon-btn" onclick="closeExperimentForm()">×</button>
    </div>
    <div class="form-grid">
      <!-- Col 1: identity + glaze -->
      <div>
        <div class="form-row">
          <div class="field"><label>Sample code</label><input id="ef-sc" value="${esc(e?.sampleCode||'')}" placeholder="e.g. BAN-007"></div>
          <div class="field"><label>Batch ID</label><input id="ef-batch" value="${esc(e?.batchId||'')}" placeholder="e.g. K26-09"></div>
        </div>
        <div class="field"><label>Experiment name *</label><input id="ef-title" value="${esc(e?.title||'')}" placeholder="e.g. Banana Ash Test 01"></div>
        <div class="field"><label>Material *</label><select id="ef-material">${materials.map(m=>`<option value="${m.id}" ${(e?.materialId||mat.id)===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Glaze recipe</label><select id="ef-glaze"><option value="">None</option>${glazes.map(g=>`<option value="${g.id}" ${e?.glazeId===g.id?'selected':''}>${esc(g.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Based on (previous exp.)</label><select id="ef-prev"><option value="">None</option>${experiments.filter(x=>!e||x.id!==e.id).map(x=>`<option value="${x.id}" ${e?.previousExpId===x.id?'selected':''}>${esc(x.sampleCode||x.title)}</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="field"><label>Date</label><input id="ef-date" type="date" value="${e?.date||new Date().toISOString().slice(0,10)}"></div>
          <div class="field"><label>Status</label><select id="ef-status">${experimentStatuses.map(s=>`<option ${(e?.status||'Planned')===s?'selected':''}>${s}</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Cone</label><select id="ef-cone"><option ${e?.cone==='Cone 06'?'selected':''}>Cone 06</option><option ${!e||e.cone==='Cone 6'?'selected':''}>Cone 6</option><option ${e?.cone==='Cone 10'?'selected':''}>Cone 10</option></select></div>
          <div class="field"><label>Atmosphere</label><select id="ef-atmosphere"><option ${!e||e.atmosphere==='Oxidation'?'selected':''}>Oxidation</option><option ${e?.atmosphere==='Reduction'?'selected':''}>Reduction</option><option ${e?.atmosphere==='Neutral'?'selected':''}>Neutral</option></select></div>
        </div>
      </div>
      <!-- Col 2: conditions + results -->
      <div>
        <div class="form-row">
          <div class="field"><label>Kiln</label><input id="ef-kiln" value="${esc(e?.kiln||'')}" placeholder="Test kiln A"></div>
          <div class="field"><label>Clay body</label><input id="ef-clay" value="${esc(e?.clayBody||'')}" placeholder="Stoneware #12"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Glaze thickness</label><input id="ef-thick" value="${esc(e?.glazeThickness||'')}" placeholder="1.2mm"></div>
          <div class="field"><label>Soak time</label><input id="ef-soak" value="${esc(e?.soakTime||'')}" placeholder="15 min"></div>
        </div>
        <div class="field"><label>Firing schedule</label><input id="ef-firesched" value="${esc(e?.firingSchedule||'')}" placeholder="60°C/h to 600°C, then…"></div>
        <div class="field"><label>Cooling schedule</label><input id="ef-coolsched" value="${esc(e?.coolingSchedule||'')}" placeholder="Crash to 1050°C, 50°C/h…"></div>
        <div class="field"><label>Result</label><textarea id="ef-result" rows="3" placeholder="Surface, color, fluidity…">${esc(e?.result||'')}</textarea></div>
        <div class="field"><label>Next steps</label><textarea id="ef-next" rows="2">${esc(e?.next||'')}</textarea></div>
        <!-- Scores -->
        <div class="field"><label>Evaluation scores (0–5)</label>
          <div class="score-input-grid">
            ${Object.entries(scoreLabels).map(([k,l])=>`
              <div class="score-input-row">
                <span>${l}</span>
                <input id="ef-sc-${k}" type="number" min="0" max="5" step="1" value="${sc[k]||0}" style="width:52px">
              </div>`).join('')}
          </div>
        </div>
        <div class="field"><label>Photo</label>
          <div class="photo-upload-area">
            ${e?.photo?`<img src="${e.photo}" class="photo-preview"><br>`:'<div class="photo-placeholder">No photo yet</div>'}
            <input type="file" id="ef-photo" accept="image/*" style="margin-top:8px" onchange="previewPhoto(this,'ef-photo-preview')">
            <img id="ef-photo-preview" class="photo-preview" style="display:none;margin-top:8px">
          </div>
        </div>
      </div>
    </div>
    <div class="editor-actions">
      <button class="secondary" onclick="closeExperimentForm()">Cancel</button>
      <button class="primary" onclick="saveExperiment('${e?.id||''}')">${e?'Save changes':'Add experiment'}</button>
    </div>
  </div>`;
}

// ── Prediction ────────────────────────────
function Prediction(){
  const r=calcRecipe();const pred=predictGlaze(r);const pos=Math.max(5,Math.min(95,(r.ratio/12)*100));
  return `<main class="page">
    <div class="page-title"><div><div class="eyebrow">Prediction</div><h2>Firing prediction</h2></div><span class="badge">Prototype</span></div>
    <div class="result-hero">
      <div class="prediction"><div class="eyebrow">Surface</div><strong>${pred.surfaceLabel}</strong>
        <p>Si:Al ${r.ratio.toFixed(2)} · COE ${pred.coe.toFixed(1)} ×10⁻⁷</p>
        <div class="gauge"><div class="gauge-dot" style="left:${pos}%"></div></div>
        <small class="muted">matte ← → gloss</small></div>
      <div class="panel">
        <table class="table"><tr><td>Surface</td><td>${pred.surfaceLabel}</td></tr>
          <tr><td>Flow</td><td>${pred.flowLabel}</td></tr><tr><td>Crystallization</td><td>${pred.crystallizeLabel}</td></tr>
          <tr><td>Color</td><td>${pred.colorLabel}</td></tr>
          <tr><td>COE</td><td>${pred.coe.toFixed(1)} ×10⁻⁷/°C</td></tr>
          <tr><td>Zone</td><td style="color:${pred.zone.color}">${pred.zone.label}</td></tr>
        </table>
      </div>
    </div>
    <div class="panel" style="margin-top:14px"><div class="notice">Does not guarantee firing results, compatibility, durability or food safety. Always test.</div></div>
  </main>`;
}
