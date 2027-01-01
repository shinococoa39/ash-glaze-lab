/**
 * data.js — ASH → GLAZE
 * THIS IS THE FILE YOU EDIT.
 * All default data: materials, categories, experiments, glazes, raw minerals.
 */

// ── Materials ─────────────────────────────
const defaultMaterials = [
  { id:'banana',  name:'Banana peel',    cat:'Fruit',      thumb:'thumb-banana', note:'High K and Ca. Classic plant ash.', ox:{SiO2:8.2,Al2O3:2.1,Fe2O3:1.3,CaO:12.5,MgO:4.8,K2O:35.2,Na2O:1.1,P2O5:18.4} },
  { id:'coffee',  name:'Coffee grounds', cat:'Beverage',   thumb:'thumb-coffee', note:'Organic origin. Composition varies with ashing conditions.',ox:{SiO2:6.8,Al2O3:1.7,Fe2O3:1.0,CaO:8.9,MgO:6.1,K2O:42.0,Na2O:0.8,P2O5:11.0} },
  { id:'tea',     name:'Tea leaves',     cat:'Beverage',   thumb:'thumb-coffee', note:'Good source of K, Ca and Mg.',ox:{SiO2:11.4,Al2O3:2.4,Fe2O3:1.1,CaO:9.8,MgO:5.7,K2O:39.4,Na2O:1.2,P2O5:14.6} },
  { id:'rice',    name:'Rice bran',      cat:'Grain',      thumb:'thumb-rice',   note:'Bran ash — distinct from rice straw / husk ash (far higher SiO2). Values unverified; replace with your own analysis.',ox:{SiO2:28,Al2O3:1.2,Fe2O3:0.7,CaO:5.2,MgO:3.2,K2O:18,Na2O:1,P2O5:13} },
  { id:'rice-straw', name:'Rice straw ash', cat:'Grain',   thumb:'thumb-rice',   note:'Silica-rich with useful K2O. Default: 800°C/2h calcined straw ash (Guzmán et al., Cerâmica 2015); SiO2 rises and K2O/Cl fall with hotter/longer calcination or washing — replace with your own analysis.',ox:{SiO2:79.6,Al2O3:0.3,Fe2O3:0.3,CaO:2.8,MgO:0.9,K2O:10.5,Na2O:0.4,P2O5:1.6} },
  { id:'rice-husk',  name:'Rice husk ash',  cat:'Grain',   thumb:'thumb-rice',   note:'Almost pure silica — behaves more like silica than a fluxing ash. Default: Japan husk ash (PMC multi-country table; Na2O/P2O5 not reported, set 0). Typical SiO2 87–97% by origin/burning.',ox:{SiO2:91.6,Al2O3:0.14,Fe2O3:0.06,CaO:0.58,MgO:0.26,K2O:2.54,Na2O:0,P2O5:0} },
  { id:'egg',     name:'Eggshell',       cat:'By-product', thumb:'thumb-egg',    note:'CaCO₃ origin. Primary CaO source.',ox:{SiO2:0.4,Al2O3:0.2,Fe2O3:0.1,CaO:91,MgO:0.7,K2O:0.1,Na2O:0.2,P2O5:0.4} },
  { id:'wood',    name:'Wood ash',       cat:'Wood',       thumb:'thumb-wood',   note:'Traditional ash glaze. Typical unwashed mixed-wood ash (CaO-dominant); varies greatly by species, washing and LOI — do not rely on this single default for a final firing; replace with your own analysis when known.',ox:{SiO2:6,Al2O3:2.5,Fe2O3:1.2,CaO:40,MgO:4,K2O:10.5,Na2O:0.7,P2O5:3} },
  { id:'corn',    name:'Corn cob',       cat:'Grain',      thumb:'thumb-rice',   note:'High K content.',ox:{SiO2:7,Al2O3:1,Fe2O3:0.6,CaO:10,MgO:4,K2O:31,Na2O:0.8,P2O5:16} },
  { id:'apple',   name:'Apple peel',     cat:'Fruit',      thumb:'thumb-banana', note:'Food by-product upcycling candidate.',ox:{SiO2:9,Al2O3:1.5,Fe2O3:0.8,CaO:13,MgO:4,K2O:34,Na2O:1,P2O5:15} },
  { id:'cacao',   name:'Cacao shell',    cat:'By-product', thumb:'thumb-coffee', note:'Organic by-product ashing candidate.',ox:{SiO2:10,Al2O3:2,Fe2O3:1.2,CaO:11,MgO:5,K2O:36,Na2O:1,P2O5:13} }
];

const defaultCategories = ['Fruit','Beverage','Grain','By-product','Wood'];

// ── Experiments
// Extended fields for lab notebook use:
//   sampleCode      : your lab notebook sample ID (e.g. "BAN-006")
//   batchId         : firing batch code (e.g. "K24-08")
//   kiln            : kiln name or identifier
//   clayBody        : clay body used
//   glazeThickness  : application thickness (e.g. "1.2mm")
//   soakTime        : soak time at peak temp (e.g. "15 min")
//   firingSchedule  : brief description of ramp schedule
//   coolingSchedule : brief description of cooling
//   status          : Planned / In Progress / Fired / Analyzed / Complete
//   scores          : { gloss, transparency, running, pinhole, crazing, crystal } — 0–5
//   previousExpId   : id of the experiment this is based on (for diff view)
//   photo           : base64 image (set via upload)
const defaultExperiments = [
  {
    id:'exp024', sampleCode:'BAN-006', batchId:'K26-08', title:'Banana peel × Base glaze',
    materialId:'banana', glazeId:'glaze001',
    date:'2026-08-18', cone:'Cone 6', atmosphere:'Oxidation',
    kiln:'Test kiln A', clayBody:'Stoneware #12', glazeThickness:'1.2mm',
    soakTime:'15 min', firingSchedule:'60°C/h to 600°C, 100°C/h to 1220°C',
    coolingSchedule:'Crash to 1050°C, 50°C/h to 600°C, free cool',
    status:'Analyzed',
    result:'Slightly more matte than predicted. Good color response.',
    next:'Increase SiO₂ by 5% and retest.',
    scores:{ gloss:2, transparency:3, running:1, pinhole:0, crazing:0, crystal:0 },
    previousExpId:'', photo:'', photoClass:'tile'
  },
  {
    id:'exp023', sampleCode:'COF-003', batchId:'K26-08', title:'Coffee grounds glaze',
    materialId:'coffee', glazeId:'glaze002',
    date:'2026-08-04', cone:'Cone 6', atmosphere:'Oxidation',
    kiln:'Test kiln A', clayBody:'Stoneware #12', glazeThickness:'1.0mm',
    soakTime:'10 min', firingSchedule:'60°C/h to 600°C, 100°C/h to 1220°C',
    coolingSchedule:'Free cool',
    status:'Analyzed',
    result:'Brown to olive tones. Fine crystal texture on surface.',
    next:'Compare with different cooling rates.',
    scores:{ gloss:3, transparency:2, running:1, pinhole:1, crazing:0, crystal:2 },
    previousExpId:'', photo:'', photoClass:'tile coffee'
  },
  {
    id:'exp022', sampleCode:'TEA-002', batchId:'K26-07', title:'Tea leaf ash',
    materialId:'tea', glazeId:'glaze003',
    date:'2026-07-21', cone:'Cone 10', atmosphere:'Reduction',
    kiln:'Gas kiln B', clayBody:'Porcelain', glazeThickness:'1.5mm',
    soakTime:'20 min', firingSchedule:'Natural ramp to 1300°C',
    coolingSchedule:'Slow cool 30°C/h to 900°C',
    status:'Complete',
    result:'Rich color development, high fluidity.',
    next:'Test thicker application.',
    scores:{ gloss:5, transparency:4, running:3, pinhole:0, crazing:0, crystal:1 },
    previousExpId:'', photo:'', photoClass:'tile rice'
  },
  {
    id:'exp021', sampleCode:'WOD-001', batchId:'K26-07', title:'Wood ash baseline',
    materialId:'wood', glazeId:'glaze001',
    date:'2026-07-03', cone:'Cone 6', atmosphere:'Oxidation',
    kiln:'Test kiln A', clayBody:'Stoneware #12', glazeThickness:'1.2mm',
    soakTime:'15 min', firingSchedule:'Standard program',
    coolingSchedule:'Free cool',
    status:'Complete',
    result:'Transparent ash glaze with good clarity.',
    next:'Check clay body compatibility.',
    scores:{ gloss:4, transparency:5, running:1, pinhole:0, crazing:0, crystal:0 },
    previousExpId:'', photo:'', photoClass:'tile'
  },
  {
    id:'exp025', sampleCode:'BAN-007', batchId:'', title:'Banana + extra silica test',
    materialId:'banana', glazeId:'',
    date:'2026-09-01', cone:'Cone 6', atmosphere:'Oxidation',
    kiln:'Test kiln A', clayBody:'Stoneware #12', glazeThickness:'1.2mm',
    soakTime:'15 min', firingSchedule:'', coolingSchedule:'',
    status:'Planned',
    result:'', next:'Compare surface vs BAN-006.',
    scores:{ gloss:0, transparency:0, running:0, pinhole:0, crazing:0, crystal:0 },
    previousExpId:'exp024', photo:'', photoClass:'tile'
  }
];

// ── Glazes ────────────────────────────────
const defaultGlazes = [
  { id:'glaze001', name:'Banana Base 01', date:'2026-08-18', cone:'Cone 6', atmosphere:'Oxidation',
    recipe:[['Banana peel',20],['Feldspar',30],['Whiting',30],['Kaolin',20]], notes:'Base recipe centered on banana ash.' },
  { id:'glaze002', name:'Coffee Olive 01', date:'2026-08-04', cone:'Cone 6', atmosphere:'Oxidation',
    recipe:[['Coffee grounds',20],['Feldspar',35],['Silica',25],['Kaolin',20]], notes:'Coffee ash color response prototype.' },
  { id:'glaze003', name:'Tea Ash 01', date:'2026-07-21', cone:'Cone 10', atmosphere:'Reduction',
    recipe:[['Tea leaves',25],['Feldspar',30],['Silica',25],['Kaolin',20]], notes:'High-temp reduction test.' }
];

// ── Raw mineral compositions ──────────────
const rawMaterialsBase = {
  'Feldspar':          { SiO2:67,  Al2O3:18,  CaO:0.5, MgO:0.1, K2O:11,  Na2O:3.5, Fe2O3:0.2, P2O5:0.1 },
  'Kaolin':            { SiO2:46,  Al2O3:38,  CaO:0.1, MgO:0.1, K2O:0.2, Na2O:0.1, Fe2O3:0.4, P2O5:0.1 },
  'Whiting':           { SiO2:0.1, Al2O3:0.1, CaO:56,  MgO:0.4, K2O:0.1, Na2O:0.1, Fe2O3:0.1, P2O5:0.1 },
  'Silica':            { SiO2:99,  Al2O3:0.2, CaO:0.1, MgO:0.1, K2O:0.1, Na2O:0.1, Fe2O3:0.1, P2O5:0.1 },
  'Dolomite':          { SiO2:0.5, Al2O3:0.1, CaO:31,  MgO:21,  K2O:0.1, Na2O:0.1, Fe2O3:0.1, P2O5:0.1 },
  'Talc':              { SiO2:60,  Al2O3:0.5, CaO:0.5, MgO:31,  K2O:0.1, Na2O:0.1, Fe2O3:0.5, P2O5:0.1 },
  'Wollastonite':      { SiO2:52,  Al2O3:0.3, CaO:45,  MgO:0.3, K2O:0.1, Na2O:0.1, Fe2O3:0.2, P2O5:0.1 },
  'Nepheline Syenite': { SiO2:61,  Al2O3:23,  CaO:0.5, MgO:0.1, K2O:4.5, Na2O:9.8, Fe2O3:0.1, P2O5:0.1 }
};
