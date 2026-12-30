/**
 * config.js — ASH → GLAZE
 * Fixed configuration. Edit data.js for your own data.
 */

// ── Oxide roles ──────────────────────────
const oxideRoles = {
  SiO2:  ['Glass former',        'RO₂'],
  Al2O3: ['Stabilizer',          'R₂O₃'],
  Fe2O3: ['Colorant',            'R₂O₃'],
  CaO:   ['Flux / modifier',     'RO'],
  MgO:   ['Modifier',            'RO'],
  K2O:   ['Flux',                'R₂O'],
  Na2O:  ['Flux',                'R₂O'],
  P2O5:  ['Glass former / crystallizer', 'R₂O₅']
};
const oxideKeys = Object.keys(oxideRoles);

// ── Molecular weights (g/mol) ─────────────
const molecularWeights = {
  SiO2:60.08, Al2O3:101.96, Fe2O3:159.69,
  CaO:56.08,  MgO:40.30,   K2O:94.20,
  Na2O:61.98, P2O5:141.94
};

// ── COE additive factors (Eppler) ─
// Stored ×10: COE(×10⁻⁷/°C) = Σ (mol% × factor/10). See calcCOE in engine.js.
const coeCoefficients = {
  SiO2:3.8, Al2O3:-0.5, Fe2O3:1.3,
  CaO:13.0, MgO:0.6,   K2O:28.0,
  Na2O:33.0, P2O5:0.0
};

// ── UMF target ranges by cone (Digitalfire/Currie) ─
const oxideTargetRanges = {
  '06':{ SiO2:[1.5,2.5],Al2O3:[0.15,0.25],CaO:[0.0,0.7],MgO:[0.0,0.35],K2O:[0.0,0.6],Na2O:[0.0,0.6],Fe2O3:[0.0,0.15],P2O5:[0.0,0.15] },
  '6': { SiO2:[2.5,4.5],Al2O3:[0.25,0.50],CaO:[0.0,0.8],MgO:[0.0,0.35],K2O:[0.0,0.5],Na2O:[0.0,0.5],Fe2O3:[0.0,0.15],P2O5:[0.0,0.15] },
  '10':{ SiO2:[3.5,6.0],Al2O3:[0.30,0.60],CaO:[0.0,0.9],MgO:[0.0,0.40],K2O:[0.0,0.5],Na2O:[0.0,0.5],Fe2O3:[0.0,0.20],P2O5:[0.0,0.15] }
};

// ── Navigation ────────────────────────────
const navItems = [
  ['home',        'Dashboard'],
  ['materials',   'Materials'],
  ['chemistry',   'Chemistry'],
  ['glaze',       'Glaze Lab'],
  ['experiments', 'Experiments'],
  ['atlas',       'Atlas']
];

// ── Thumbnail auto-pick ───────────────────
function pickThumb(name) {
  const n = name.toLowerCase();
  if (/coffee|cacao|tea|chai/.test(n))       return 'thumb-coffee';
  if (/egg|shell/.test(n))                   return 'thumb-egg';
  if (/wood|timber|oak|pine|bamboo/.test(n)) return 'thumb-wood';
  if (/rice|corn|grain|wheat|bran/.test(n))  return 'thumb-rice';
  return 'thumb-banana';
}

// ── Legacy Stull zones (kept for backward compat with engine.js predictGlaze) ─
const stullZones = [
  { id:'undermelt', label:'Underfired',   color:'#c8b8a2', desc:'High SiO₂, difficult to melt.',        test:(si,al)=>si>11&&al<0.45 },
  { id:'matte',     label:'Matte',        color:'#a8b89a', desc:'High Al₂O₃. Matte to satin surface.',  test:(si,al)=>al>=0.45&&si<=9 },
  { id:'satin',     label:'Satin',        color:'#8faa8b', desc:'Reliable semi-matte zone.',             test:(si,al)=>al>=0.28&&al<0.45&&si>4&&si<=9 },
  { id:'gloss',     label:'Gloss',        color:'#7698aa', desc:'Well-melted, smooth glossy surface.',   test:(si,al)=>al>=0.18&&al<0.45&&si>6&&si<=11 },
  { id:'overmelt',  label:'Runs',         color:'#b07a6a', desc:'Excess flux. Risk of running.',         test:(si,al)=>al<0.18&&si>5 }
];

// ── Benchmark glazes ──────────────────────
const benchmarkGlazes = [
  { id:'bm-celadon',   name:'Celadon',          cone:'6',  cluster:'ash',
    desc:'Iron-celadon. Pale blue-green, translucent, smooth gloss.', color:'#9ab8c0',
    umf:{ SiO2:3.8, Al2O3:0.40, CaO:0.65, MgO:0.12, K2O:0.16, Na2O:0.07, Fe2O3:0.04, P2O5:0.01 } },
  { id:'bm-tenmoku',   name:'Tenmoku',           cone:'10', cluster:'iron',
    desc:'High-iron black/brown. Dense, fluid. Classic reduction glaze.', color:'#3a2a1e',
    umf:{ SiO2:3.5, Al2O3:0.38, CaO:0.62, MgO:0.18, K2O:0.12, Na2O:0.08, Fe2O3:0.18, P2O5:0.01 } },
  { id:'bm-shino',     name:'Shino',             cone:'10', cluster:'ash',
    desc:'High-feldspar matte white. Thick, textured, orange flash in reduction.', color:'#e8d0b0',
    umf:{ SiO2:5.5, Al2O3:0.55, CaO:0.10, MgO:0.05, K2O:0.70, Na2O:0.15, Fe2O3:0.02, P2O5:0.01 } },
  { id:'bm-oribe',     name:'Oribe',             cone:'10', cluster:'copper',
    desc:'Copper green. Gloss, fluid. Reduction turns red.', color:'#4a7a4a',
    umf:{ SiO2:3.2, Al2O3:0.32, CaO:0.55, MgO:0.20, K2O:0.18, Na2O:0.07, Fe2O3:0.02, P2O5:0.01 } },
  { id:'bm-ash',       name:'Classic Ash',       cone:'10', cluster:'ash',
    desc:'Traditional wood-ash glaze. Variable, streaky, natural texture.', color:'#b0a888',
    umf:{ SiO2:4.2, Al2O3:0.42, CaO:0.70, MgO:0.15, K2O:0.10, Na2O:0.05, Fe2O3:0.03, P2O5:0.02 } },
  { id:'bm-mattewh',   name:'Matte White',       cone:'6',  cluster:'matte',
    desc:'Opaque matte. High alumina, smooth surface. Functional ware standard.', color:'#f0ede6',
    umf:{ SiO2:2.8, Al2O3:0.50, CaO:0.45, MgO:0.30, K2O:0.15, Na2O:0.10, Fe2O3:0.01, P2O5:0.01 } },
  { id:'bm-satinm',    name:'Satin Matte',       cone:'6',  cluster:'matte',
    desc:'Smooth satin. Low Al, balanced flux. Reliable functional glaze.', color:'#e0ddd6',
    umf:{ SiO2:3.2, Al2O3:0.35, CaO:0.50, MgO:0.25, K2O:0.18, Na2O:0.07, Fe2O3:0.01, P2O5:0.01 } },
  { id:'bm-transpgls', name:'Transparent Gloss', cone:'6',  cluster:'gloss',
    desc:'Clear glossy liner. Well-balanced. Food-safe standard.', color:'#c8dce8',
    umf:{ SiO2:3.5, Al2O3:0.35, CaO:0.55, MgO:0.20, K2O:0.18, Na2O:0.07, Fe2O3:0.01, P2O5:0.01 } },
  { id:'bm-albany',    name:'Albany Slip Style', cone:'10', cluster:'iron',
    desc:'Albany-slip equivalent. Brown, glossy, minimal additions.', color:'#5a3c28',
    umf:{ SiO2:3.8, Al2O3:0.42, CaO:0.35, MgO:0.10, K2O:0.25, Na2O:0.30, Fe2O3:0.08, P2O5:0.01 } },
  { id:'bm-lineblend', name:'Line Blend Std',    cone:'6',  cluster:'gloss',
    desc:'Currie grid center point. Balanced reference for systematic tests.', color:'#d0c8bc',
    umf:{ SiO2:3.0, Al2O3:0.33, CaO:0.50, MgO:0.20, K2O:0.20, Na2O:0.10, Fe2O3:0.01, P2O5:0.01 } }
];

const benchmarkClusters = {
  ash:    { label:'Ash / Celadon',  color:'#8faa8b' },
  iron:   { label:'Iron / Tenmoku', color:'#7a5040' },
  copper: { label:'Copper',         color:'#5a8a6a' },
  matte:  { label:'Matte',          color:'#b0a888' },
  gloss:  { label:'Gloss',          color:'#7698aa' }
};

// ── Experiment status options ─────────────
const experimentStatuses = ['Planned','In Progress','Fired','Analyzed','Complete'];

// ── Evaluation score labels ───────────────
const scoreLabels = {
  gloss:        'Surface gloss',
  transparency: 'Transparency',
  running:      'Running / Flow',
  pinhole:      'Pinholes',
  crazing:      'Crazing',
  crystal:      'Crystallization'
};

// ═══════════════════════════════════════════════════════════════
// Stull Chart — configuration data object
// Axis: SiO₂ 0–7.2 / Al₂O₃ 0–1.0
// All polygon coordinates are [SiO₂, Al₂O₃] UMF pairs.
// Boundary coordinates are digitized approximations from the
// historical Stull Chart (Stull 1912, Rhodes reference).
// ═══════════════════════════════════════════════════════════════
const stullChartConfig = {
  axis: {
    x: { key:'SiO2',  min:0,   max:7.2, majorStep:0.6, label:'SiO₂ (UMF)' },
    y: { key:'Al2O3', min:0.0, max:1.0, majorStep:0.1, label:'Al₂O₃ (UMF)' }
  },
  // Surface regions — polygon vertices as [SiO2, Al2O3]
  regions: {
    // UNFUSED — upper-left band (approx. digitized from reference image)
    unfused: {
      labelEn:'UNFUSED', labelJa:'未溶融',
      category:'immature', fill:'#9A5A9E', opacity:0.88, labelColor:'#1F1520',
      appearance:'Rough, dry, powdery surface. Glaze has not fully melted.',
      meaning:'May not have matured at this firing temperature. Distinct from intentional matte.',
      riskLevel:'warning',
      points:[[0.0,0.52],[0.0,1.0],[3.4,1.0],[3.2,0.62],[2.6,0.52],[1.6,0.46]]
    },
    // MATTE — diagonal band left-center (approx. digitized)
    matte: {
      labelEn:'MATTE', labelJa:'マット',
      category:'mature-surface', fill:'#19B8CF', opacity:0.90, labelColor:'#17292D',
      appearance:'Low sheen, calm surface. Fully mature matte.',
      meaning:'Surface has matured with low gloss. Different from underfired dry surface.',
      riskLevel:'information',
      points:[[0.0,0.30],[0.0,0.52],[1.6,0.46],[2.6,0.52],[3.2,0.62],[3.4,1.0],[7.2,1.0],[7.2,0.55],[5.0,0.48],[3.8,0.42],[3.0,0.28],[1.8,0.25],[0.9,0.27]]
    },
    // SEMI-MATTE — narrow band right of Matte (approx. digitized)
    semiMatte: {
      labelEn:'SEMI-MATTE', labelJa:'半マット',
      category:'mature-surface', fill:'#7AD4D2', opacity:0.88, labelColor:'#1D3332',
      appearance:'Soft satin sheen. Between matte and gloss.',
      meaning:'Mature surface with gentle reflectivity.',
      riskLevel:'information',
      points:[[0.0,0.20],[0.0,0.30],[0.9,0.27],[1.8,0.25],[3.0,0.28],[3.8,0.42],[5.0,0.48],[7.2,0.55],[7.2,0.38],[5.4,0.30],[4.2,0.22],[3.2,0.17],[1.8,0.16],[0.9,0.19]]
    },
    // BRIGHT — central mature gloss area (approx. digitized)
    bright: {
      labelEn:'BRIGHT', labelJa:'光沢',
      category:'mature-surface', fill:'#E8F4F8', opacity:0.95, labelColor:'#343434',
      appearance:'Smooth, glassy, glossy surface.',
      meaning:'Well-melted gloss glaze candidate.',
      riskLevel:'information',
      points:[[0.0,0.0],[2.4,0.0],[3.4,0.04],[4.6,0.08],[5.8,0.14],[7.2,0.22],[7.2,0.38],[5.4,0.30],[4.2,0.22],[3.2,0.17],[1.8,0.16],[0.9,0.19],[0.0,0.20]]
    },
    // UNDERFIRED — lower-right area (approx. digitized)
    underfired: {
      labelEn:'UNDERFIRED', labelJa:'焼成不足',
      category:'immature', fill:'#7854A5', opacity:0.82, labelColor:'#22192E',
      appearance:'Dry, cloudy, rough surface. Insufficient gloss.',
      meaning:'May not have reached maturity. Matte here is NOT mature matte.',
      riskLevel:'warning',
      points:[[2.4,0.0],[7.2,0.0],[7.2,0.22],[5.8,0.14],[4.6,0.08],[3.4,0.04]]
    }
  },
  // Risk overlays — layered on top, do not replace surface fill
  overlays: {
    crazed: {
      labelEn:'CRAZED', labelJa:'貫入リスク',
      category:'historical-risk', deterministic:false,
      meaning:'Historical Stull Chart region where crazing was observed. NOT a definitive prediction.',
      warning:'Actual crazing depends on glaze/clay body COE match, firing conditions and cooling rate.',
      // approx. digitized from reference image
      points:[[0.0,0.0],[0.0,0.50],[1.8,0.44],[2.8,0.50],[3.6,0.46],[4.2,0.42],[4.8,0.24],[3.8,0.18],[2.0,0.0]]
    }
  },
  // Trend lines
  trendLines: {
    highestGloss: {
      labelEn:'HIGHEST GLOSS', labelJa:'最高光沢の傾向',
      deterministic:false,
      points:[[1.3,0.20],[6.5,0.60]],
      meaning:'Trend line indicating highest gloss tendency. Not a definitive zone boundary.'
    }
  },
  // Ratio guide lines
  ratioGuides: [
    { id:'ratio_4', label:'Si:Al = 4', eq:(si)=>si/4, color:'#556655', dash:'5 4',
      note:'Reference boundary between Matte and Semi-matte' },
    { id:'ratio_5', label:'Si:Al = 5', eq:(si)=>si/5, color:'#335577', dash:'3 4',
      note:'Reference boundary between Semi-matte and Bright' }
  ]
};

// ── Stull classification logic ────────────
function classifyStull(si, al) {
  const cfg = stullChartConfig;

  // Validate
  if (typeof si !== 'number' || typeof al !== 'number' || isNaN(si) || isNaN(al)) {
    return { surface:null, risks:[], nearBoundary:false, outsideChart:true, reason:'Invalid values' };
  }
  if (si < cfg.axis.x.min || si > cfg.axis.x.max || al < cfg.axis.y.min || al > cfg.axis.y.max) {
    return { surface:null, risks:[], nearBoundary:false, outsideChart:true,
      reason:`SiO₂ ${si.toFixed(3)} / Al₂O₃ ${al.toFixed(3)} is outside chart range (0–7.2 / 0–1.0)` };
  }

  // Ray-casting point-in-polygon
  function pointInPoly(pts, px, py) {
    let inside = false;
    for (let i=0, j=pts.length-1; i<pts.length; j=i++) {
      const [xi,yi]=pts[i], [xj,yj]=pts[j];
      if (((yi>py) !== (yj>py)) && (px < (xj-xi)*(py-yi)/(yj-yi)+xi)) inside = !inside;
    }
    return inside;
  }

  // Surface region classification (priority order)
  const order = ['unfused','matte','semiMatte','bright','underfired'];
  let surfaceId = null, surfaceData = null;
  for (const id of order) {
    const reg = cfg.regions[id];
    if (pointInPoly(reg.points, si, al)) { surfaceId=id; surfaceData=reg; break; }
  }

  // Crazing risk (independent of surface)
  const risks = [];
  if (pointInPoly(cfg.overlays.crazed.points, si, al)) {
    const c = cfg.overlays.crazed;
    risks.push({ id:'crazed', labelEn:c.labelEn, labelJa:c.labelJa,
      confidence:'historical-reference', meaning:c.meaning, warning:c.warning });
  }

  // Near-boundary check (UMF tolerance 0.08)
  let nearBoundary = false;
  if (surfaceId) {
    for (const [dx,dy] of [[0.08,0],[-0.08,0],[0,0.08],[0,-0.08]]) {
      for (const id of order) {
        if (id !== surfaceId && pointInPoly(cfg.regions[id].points, si+dx, al+dy)) {
          nearBoundary = true; break;
        }
      }
      if (nearBoundary) break;
    }
  }

  const unknownSurface = { id:'unknown', labelEn:'Not classified', labelJa:'分類外',
    fill:'#ccc', category:'unknown', appearance:'—',
    meaning:'Position does not fall within a defined region.', riskLevel:'warning', confidence:'reference' };

  return {
    surface: surfaceId ? {
      id:surfaceId, labelEn:surfaceData.labelEn, labelJa:surfaceData.labelJa,
      fill:surfaceData.fill, category:surfaceData.category,
      appearance:surfaceData.appearance, meaning:surfaceData.meaning,
      riskLevel:surfaceData.riskLevel, confidence:'reference'
    } : unknownSurface,
    risks, nearBoundary, outsideChart:false
  };
}

// ── Legacy getStullZone (kept for engine.js predictGlaze) ────
function getStullZone(si, al) {
  const cl = classifyStull(si, al);
  if (cl.outsideChart) return { id:'unknown', label:'Out of range', color:'#d0cfc8', desc:'Outside Stull Chart boundaries.' };
  const s = cl.surface;
  // Map new region ids to legacy format
  const labelMap = { unfused:'Unfused', matte:'Matte', semiMatte:'Semi-matte',
                     bright:'Bright', underfired:'Underfired', unknown:'Unknown' };
  return { id:s.id, label:labelMap[s.id]||s.labelEn, color:s.fill, desc:s.appearance };
}
