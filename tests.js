/**
 * tests.js — headless checks for the chemistry engine.
 * Run: node tests.js   (not loaded by index.html)
 */
global.localStorage = { _:{}, getItem(k){return this._[k]??null},
  setItem(k,v){this._[k]=v}, clear(){this._={}} };
const fs = require('fs'), path = require('path');
let code = ['data.js','config.js','engine.js']
  .map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
code += `
let failures = 0;
function check(name, cond, detail=''){
  console.log((cond?'PASS':'FAIL')+'  '+name+(detail?'  '+detail:''));
  if(!cond) failures++;
}
const near=(a,b,t=0.02)=>Math.abs(a-b)<=t;

// 1. Flux normalisation: R2O+RO must equal 1.000 for any real recipe
for(const [n,r] of [['banana base',state.recipe],
                    ['feldspar 100%',[['Feldspar',100]]],
                    ['whiting/kaolin/silica',[['Whiting',20],['Kaolin',20],['Silica',60]]]]){
  const c=calcRecipe(r);
  check(n+': flux sums to 1', near(c.seger.R2O+c.seger.RO,1,1e-9),
        'R2O+RO='+(c.seger.R2O+c.seger.RO).toFixed(3)+' SiO2='+c.umf.SiO2.toFixed(2)+
        ' Al2O3='+c.umf.Al2O3.toFixed(3)+' COE='+calcCOE(c.umf).toFixed(1));
}
// 2. Known values: pure feldspar UMF approx SiO2 6.0, Al2O3 0.96, K2O 0.63
const f=calcRecipe([['Feldspar',100]]);
check('feldspar UMF', near(f.umf.SiO2,6.04,0.05)&&near(f.umf.Al2O3,0.96,0.03)&&near(f.umf.K2O,0.63,0.03));
// 3. COE in a sane range for benchmark glazes (roughly 45-75 x10^-7)
for(const b of benchmarkGlazes){
  const coe=calcCOE(b.umf);
  check('COE '+b.name, coe>40&&coe<80, coe.toFixed(1));
}
// 4. Edge cases do not crash / NaN
for(const [n,r] of [['empty',[]],['zero',[['Silica',0]]],['unknown',[['Nope',50]]],
                    ['negative',[['Silica',-10],['Whiting',20]]]]){
  const c=calcRecipe(r);
  check('edge '+n, Object.values(c.umf).every(v=>isFinite(v))&&isFinite(calcCOE(c.umf)),
        'unknown='+JSON.stringify(c.unknown));
}
// 5. Stull classification covers the whole chart (no gaps)
let gaps=0,total=0;
for(let si=0;si<=7.2;si+=0.2) for(let al=0;al<=1.0;al+=0.05){
  total++; if(classifyStull(si,al).surface.id==='unknown') gaps++;
}
check('Stull chart fully tiled', gaps===0, gaps+'/'+total+' unclassified');
// 6. Benchmark zones are sensible
const zoneOf=n=>getStullZone(benchmarkGlazes.find(b=>b.name===n).umf.SiO2,
                             benchmarkGlazes.find(b=>b.name===n).umf.Al2O3).label;
check('Shino is Matte', zoneOf('Shino')==='Matte', zoneOf('Shino'));
check('Classic Ash not Underfired', zoneOf('Classic Ash')!=='Underfired', zoneOf('Classic Ash'));
// 7. Seger: P2O5 is R2O5, not RO2
const banana=calcRecipe(state.recipe);
check('P2O5 grouped as R2O5', near(banana.seger.RO2,banana.umf.SiO2,1e-9)&&banana.seger.R2O5>0);

// 8. Wood ash default is CaO-dominant typical unwashed ash (2027-01-01 sources:
// PMC CaO46.7/SiO2 7.8/K2O9.6; MDPI CaO38.8/K2O11.2/SiO2~4.1; oak CaO38.0/K2O10.6/SiO2 5.5).
// Oxide sum <100 leaves room for LOI/carbonate in raw ash. Eggshell CaO 91 (calcined) unchanged.
const wood=defaultMaterials.find(m=>m.id==='wood').ox;
const woodSum=Object.values(wood).reduce((a,b)=>a+b,0);
check('wood ash CaO-dominant', wood.CaO>=35&&wood.CaO<=48&&wood.SiO2<10&&wood.K2O>=8&&wood.K2O<=13,
      'CaO='+wood.CaO+' SiO2='+wood.SiO2+' K2O='+wood.K2O+' sum='+woodSum.toFixed(1));
check('wood ash sum leaves LOI room', woodSum>55&&woodSum<90, 'sum='+woodSum.toFixed(1));
check('eggshell CaO 91 kept (calcined basis)', defaultMaterials.find(m=>m.id==='egg').ox.CaO===91);

// 9. Rice straw/husk ash are silica-dominant and distinct from rice bran
// (2027-01-02 sources: Guzmán et al. Cerâmica 2015 straw 800C SiO2 79.62/K2O 10.53/CaO 2.80;
// PMC husk table Japan SiO2 91.6/K2O 2.54/CaO 0.58, typical SiO2 87-97).
const straw=defaultMaterials.find(m=>m.id==='rice-straw').ox;
const husk=defaultMaterials.find(m=>m.id==='rice-husk').ox;
check('rice straw ash silica+K dominant', straw.SiO2>70&&straw.SiO2<90&&straw.K2O>5&&straw.K2O<16&&straw.CaO<6,
      'SiO2='+straw.SiO2+' K2O='+straw.K2O+' CaO='+straw.CaO);
check('rice husk ash near-pure silica', husk.SiO2>=87&&husk.SiO2<=97&&husk.K2O<6&&husk.CaO<3,
      'SiO2='+husk.SiO2+' K2O='+husk.K2O+' CaO='+husk.CaO);
check('rice bran kept distinct from straw/husk',
      defaultMaterials.find(m=>m.id==='rice').ox.SiO2<straw.SiO2);

console.log(failures? failures+' FAILURES' : 'ALL TESTS PASSED');
process.exit(failures?1:0);
`;
eval(code);
