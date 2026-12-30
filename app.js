/**
 * app.js — ASH → GLAZE
 * Routing, CRUD, photo upload, boot.
 */

const pages={
  home:Home, materials:Materials, detail:Detail, ash:Ash,
  glaze:Glaze, prediction:Prediction, experiments:Experiments,
  atlas:Atlas, chemistry:Chemistry
};

function go(page){ state.page=page; state.activeGlazePopup=null; saveAll(); render(); window.scrollTo({top:0,behavior:'smooth'}); }
function render(){ document.getElementById('app').innerHTML=`<div class="app-shell">${Header()}${(pages[state.page]||Home)()}${Footer()}</div>`; }
function toast(msg){ const d=document.createElement('div'); d.className='toast'; d.textContent=msg; document.body.appendChild(d); setTimeout(()=>d.remove(),2200); }
function material(id){ state.material=id; state.page='detail'; saveAll(); render(); }

// ── Popup ─────────────────────────────────
function openGlazePopup(id){ state.activeGlazePopup=id; saveAll(); render(); }
function closeGlazePopup(){ state.activeGlazePopup=null; render(); }

// ── Reset ─────────────────────────────────
function confirmReset(){
  if(!confirm('Reset ALL data to defaults?\nThis cannot be undone.')) return;
  localStorage.clear();
  materials=JSON.parse(JSON.stringify(defaultMaterials));
  categories=JSON.parse(JSON.stringify(defaultCategories));
  experiments=JSON.parse(JSON.stringify(defaultExperiments));
  glazes=JSON.parse(JSON.stringify(defaultGlazes));
  state={page:'home',material:'banana',materialTab:'All',experimentFilter:'All',
    experimentStatus:'All',search:'',cone:'6',atmosphere:'Oxidation',
    recipe:[['Banana peel',20],['Feldspar',30],['Whiting',30],['Kaolin',20]],
    editingMaterial:null,editingExperiment:null,showMaterialForm:false,showExperimentForm:false,
    activeGlazePopup:null,compareIds:[],showBenchmarks:true,benchmarkConeFilter:'All',
    color:{Cu:0.5,Fe:1,Mn:0,Co:0,Ti:0}};
  saveAll(); render(); toast('Data reset');
}

// ── Photo ─────────────────────────────────
function previewPhoto(input,previewId){
  const file=input.files[0]; if(!file) return;
  const r=new FileReader(); r.onload=e=>{const img=document.getElementById(previewId);if(img){img.src=e.target.result;img.style.display='block'}}; r.readAsDataURL(file);
}
async function readPhotoAsBase64(input){
  return new Promise(res=>{
    const file=input?.files?.[0]; if(!file){res('');return}
    const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=()=>res(''); r.readAsDataURL(file);
  });
}

// ── Materials CRUD ────────────────────────
function openMaterialForm(id=null){state.editingMaterial=id;state.showMaterialForm=true;saveAll();render()}
function closeMaterialForm(){state.editingMaterial=null;state.showMaterialForm=false;saveAll();render()}
function saveMaterial(id){
  const name=document.getElementById('mf-name').value.trim();
  if(!name){toast('Please enter a name');return}
  const ox={};
  oxideKeys.forEach(k=>{ox[k]=parseFloat(document.getElementById('mf-'+k).value)||0});
  const payload={name,cat:document.getElementById('mf-cat').value,note:document.getElementById('mf-note').value.trim(),ox,thumb:pickThumb(name)};
  if(id){Object.assign(materialById(id),payload);state.material=id}
  else{const item={id:slug(name)+'-'+Date.now(),...payload};materials.unshift(item);state.material=item.id}
  saveAll();closeMaterialForm();toast(id?'Updated':'Added');
}
function deleteMaterial(id){
  if(!confirm('Delete this material?')) return;
  materials=materials.filter(m=>m.id!==id);
  if(state.material===id)state.material=materials[0]?.id||'';
  saveAll();go('materials');toast('Deleted');
}

// ── Categories ────────────────────────────
function addCategory(){const n=prompt('New tab name');if(!n?.trim())return;if(categories.includes(n.trim())){toast('Exists');return}categories.push(n.trim());state.materialTab=n.trim();saveAll();render()}
function renameCategory(cat){const n=prompt('Rename',cat);if(!n?.trim()||n===cat)return;if(categories.includes(n.trim())){toast('Exists');return}categories=categories.map(c=>c===cat?n.trim():c);materials.forEach(m=>{if(m.cat===cat)m.cat=n.trim()});if(state.materialTab===cat)state.materialTab=n.trim();saveAll();render()}
function deleteCategory(cat){if(materials.some(m=>m.cat===cat)){toast('Move materials first');return}if(confirm(`Delete tab "${cat}"?`)){categories=categories.filter(c=>c!==cat);state.materialTab='All';saveAll();render()}}
function manageTabs(){const cat=state.materialTab;if(cat==='All'){toast('Select a tab first');return}const a=prompt(`Edit "${cat}"\n1=Rename  2=Delete`);if(a==='1')renameCategory(cat);if(a==='2')deleteCategory(cat)}

// ── Glazes ────────────────────────────────
function saveGlaze(){
  const name=prompt('Glaze name',`Glaze ${glazes.length+1}`);if(!name?.trim())return;
  glazes.unshift({id:newId('glaze'),name:name.trim(),date:new Date().toISOString().slice(0,10),
    cone:`Cone ${state.cone==='06'?'06':state.cone}`,atmosphere:state.atmosphere,
    recipe:JSON.parse(JSON.stringify(state.recipe)),notes:prompt('Notes (optional)','')});
  saveAll();toast('Glaze saved');render();
}
function loadGlaze(id){const g=glazeById(id);if(!g)return;state.recipe=JSON.parse(JSON.stringify(g.recipe));state.cone=g.cone.replace('Cone ','');state.atmosphere=g.atmosphere;saveAll();go('glaze')}
function deleteGlaze(id){if(!confirm('Delete glaze?'))return;glazes=glazes.filter(g=>g.id!==id);saveAll();render()}

// ── Experiments ───────────────────────────
function openExperimentForm(id=null){
  // フォームを開く前に Experiments ページに遷移する
  // (Dashboard から呼ばれた場合も正しく動作するよう)
  state.editingExperiment=id;
  state.showExperimentForm=true;
  state.page='experiments';
  saveAll();
  render();
  // フォームが画面に出たらスクロール
  setTimeout(()=>{
    const form=document.querySelector('.editor-panel');
    if(form) form.scrollIntoView({behavior:'smooth',block:'start'});
  },80);
}
function editExperiment(id){openExperimentForm(id)}
function closeExperimentForm(){state.editingExperiment=null;state.showExperimentForm=false;saveAll();render()}

async function saveExperiment(id){
  const title=document.getElementById('ef-title').value.trim();
  if(!title){toast('Please enter a name');return}
  const photoInput=document.getElementById('ef-photo');
  const existingExp=id?expById(id):null;
  const photo=photoInput?.files?.length?await readPhotoAsBase64(photoInput):(existingExp?.photo||'');
  const scores={};
  Object.keys(scoreLabels).forEach(k=>{scores[k]=parseInt(document.getElementById('ef-sc-'+k)?.value)||0});

  const payload={
    title,
    sampleCode: document.getElementById('ef-sc').value.trim(),
    batchId:    document.getElementById('ef-batch').value.trim(),
    materialId: document.getElementById('ef-material').value,
    glazeId:    document.getElementById('ef-glaze').value,
    previousExpId: document.getElementById('ef-prev').value,
    date:       document.getElementById('ef-date').value,
    status:     document.getElementById('ef-status').value,
    cone:       document.getElementById('ef-cone').value,
    atmosphere: document.getElementById('ef-atmosphere').value,
    kiln:       document.getElementById('ef-kiln').value.trim(),
    clayBody:   document.getElementById('ef-clay').value.trim(),
    glazeThickness: document.getElementById('ef-thick').value.trim(),
    soakTime:   document.getElementById('ef-soak').value.trim(),
    firingSchedule: document.getElementById('ef-firesched').value.trim(),
    coolingSchedule:document.getElementById('ef-coolsched').value.trim(),
    result:     document.getElementById('ef-result').value.trim(),
    next:       document.getElementById('ef-next').value.trim(),
    scores, photo, photoClass:'tile'
  };
  if(id)Object.assign(experiments.find(e=>e.id===id),payload);
  else experiments.unshift({id:newId('exp'),...payload});
  saveAll();closeExperimentForm();toast(id?'Updated':'Added');
}

function deleteExperiment(id){if(!confirm('Delete experiment?'))return;experiments=experiments.filter(e=>e.id!==id);saveAll();render()}

// ── Quick status update ───────────────────
function markFired(id){
  const e=expById(id);if(!e)return;e.status='Fired';saveAll();render();toast('Marked as Fired');
}

// ── Boot ──────────────────────────────────
render();
