# ASH → GLAZE
### Circular Ceramic Materials — Research Lab Notebook

A browser-based lab notebook for ceramic glaze research using food, plant and wood by-product ashes. Track firing experiments, design glazes with accurate UMF chemistry, benchmark against reference glazes on a Stull Chart, and manage your full research workflow from planning to analysis.

---

## Quick start

1. Place all files in one folder
2. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge)
3. No server, no installation, no account required

All data is stored in browser `localStorage` automatically.  
Use **⬇** in the header to export a JSON backup and **⬆** to import one —
do this regularly, because clearing browser data erases everything.
Use the **↺** button in the header to reset to default data at any time.
Photos are downscaled to max 1200px JPEG before storage.

Chemistry notes: UMF normalises flux (CaO+MgO+K₂O+Na₂O) to 1.000.
COE uses Eppler additive factors per oxide **mole %** (result ×10⁻⁷/°C).
P₂O₅ is grouped as R₂O₅, not RO₂. Run `node tests.js` to verify the engine.

---

## File structure

```
ash-glaze/
│
├── index.html          Entry point — sets script load order
├── styles.css          All visual styling
│
├── data.js             ← EDIT THIS for your own data
│                         Default materials, experiments, glazes,
│                         and mineral raw material compositions
│
├── config.js           Fixed configuration (rarely needs editing)
│                         Oxide roles, molecular weights, COE coefficients,
│                         UMF target ranges, Stull zones, benchmark glazes,
│                         experiment status options, evaluation score labels
│
├── engine.js           Calculation logic (no UI)
│                         Molecular-weight-based UMF / Seger formula,
│                         COE, target range checks, benchmark detection,
│                         sensitivity analysis, experiment diff, dashboard stats
│
├── ui.js               All HTML rendering (template layer)
│                         Every page is a function — edit here for layout changes
│
└── app.js              App wiring
                          Routing, CRUD event handlers, photo upload, boot
```

**Script load order matters.** `index.html` loads in dependency sequence:

```
data.js → config.js → engine.js → ui.js → app.js
```

---

## Features

### Dashboard (Home)
The home screen is a research dashboard, not a marketing page.

- **Status overview** — count of experiments at each stage: Planned / In Progress / Fired / Analyzed / Complete. Click any tile to jump to that filter in the Experiments log.
- **Recent experiments** — last 5 entries with thumbnail, sample code, date and status.
- **Planned queue** — upcoming experiments with a one-click → button to mark them as Fired.
- **Current recipe status** — live Stull zone and nearest benchmark glaze for whatever is loaded in Glaze Lab.
- **Average scores** — aggregated gloss, transparency, running, pinhole, crazing and crystallization scores across all rated experiments.

---

### Materials library
- Add, edit and delete ash materials
- Enter oxide composition (wt%) from XRF measurement or literature
- Organize by custom category tabs (add, rename, delete tabs)
- Thumbnail auto-assigned from material name keywords

---

### Glaze Lab
The core design and analysis workspace.

**Recipe editor**
- Batch weight % composition with ingredient selector
- Live total indicator — warns if the recipe does not sum to 100%
- Cone and atmosphere selection

**UMF results — accurate molecular weight calculation**  
Uses the standard Seger / Unity Molecular Formula method:
1. Obtain oxide wt% for each ingredient
2. Divide by molecular weight → moles per 100 g batch fraction
3. Sum mole contributions across all ingredients
4. Normalise so that flux group (RO + R₂O) = 1.000

**Full Seger formula display**  
R₂O + RO : 1 : R₂O₃ : RO₂ — with group subtotals.

**UMF vs target range table**  
Each oxide compared to Cone 06 / 6 / 10 reference ranges (Digitalfire / Currie grid). Status shown as ● (in range) or ○ (low / high) with colour coding.

**COE (coefficient of thermal expansion)**  
Calculated from UMF values × Eppler coefficients (×10⁻⁷ / °C).  
Useful indicator for clay body compatibility — matching COE reduces crazing and shivering risk.  
Typical ranges: earthenware ~60–70, stoneware ~55–65.

**Nearest benchmark glaze**  
Detects the closest reference glaze by Euclidean distance in UMF space (SiO₂, Al₂O₃, CaO, K₂O, Na₂O, MgO). Shows similarity %, and per-oxide direction of difference.

**Stull Chart — always visible**  
- Zone shading: Matte / Satin / Gloss / Runs / Underfired
- Your saved glazes as ● circles — click for full detail popup
- 10 benchmark reference glazes as ◆ diamonds — click for reference UMF
- Toggle benchmarks on/off; filter by cone
- Current recipe updates live as you edit

**Sensitivity analysis table**  
Shows predicted UMF change if each ingredient is increased by +5 wt%. Green = increase, red = decrease. Useful for planning adjustments before mixing.

**Glaze detail popup**  
Click any glaze dot (yours or benchmark) to see:
- Full Seger formula
- UMF vs target range table
- Si:Al ratio, COE, Stull zone
- Nearest benchmark comparison with per-oxide deltas
- Load into editor / Delete

---

### Experiments — Lab notebook format

Each experiment record stores:

| Field | Description |
|---|---|
| `Sample code` | Your lab notebook ID (e.g. BAN-007) |
| `Batch ID` | Firing batch code (e.g. K26-09) |
| `Status` | Planned → In Progress → Fired → Analyzed → Complete |
| `Material` | Linked ash material |
| `Glaze recipe` | Linked saved glaze |
| `Based on` | Link to a previous experiment for diff view |
| `Cone / Atmosphere` | Firing conditions |
| `Kiln` | Kiln name or ID |
| `Clay body` | Clay body used |
| `Glaze thickness` | Application thickness (e.g. 1.2 mm) |
| `Soak time` | Hold time at peak temperature |
| `Firing schedule` | Ramp description |
| `Cooling schedule` | Cooling description |
| `Result` | Free-text firing result |
| `Next steps` | Follow-up actions |
| `Scores` | Gloss / Transparency / Running / Pinhole / Crazing / Crystal (0–5) |
| `Photo` | Image from device, stored as base64 in localStorage |

**Diff view**  
When an experiment is linked to a previous one via "Based on", the UMF delta between the two glaze recipes is shown inline as Δ chips (↑ red = higher, ↓ blue = lower).

**Firing conditions**  
Collapsed by default under a `<details>` element to keep the list dense. Click to expand.

**Filters**  
Filter by material tab and by status tab simultaneously.

---

### Compare
Select up to 4 experiments to display side by side:
- Photo
- Sample code and status
- Full UMF table with Si:Al and COE
- Evaluation scores
- Result text

---

### Benchmark glaze reference

10 reference glazes are pre-loaded in `config.js`:

| Name | Cone | Character |
|---|---|---|
| Celadon | 6 | Iron-celadon, pale blue-green, translucent gloss |
| Tenmoku | 10 | High-iron black/brown, dense, reduction |
| Shino | 10 | High-feldspar matte white, thick, textured |
| Oribe | 10 | Copper green, fluid, gloss |
| Classic Ash | 10 | Traditional wood-ash, variable, natural |
| Matte White | 6 | Opaque matte, high alumina, functional |
| Satin Matte | 6 | Smooth satin, balanced flux |
| Transparent Gloss | 6 | Clear glossy liner, food-safe reference |
| Albany Slip Style | 10 | Brown, glossy, minimal additions |
| Line Blend Std | 6 | Currie grid centre, systematic test reference |

Sources: Digitalfire, Rhodes *Glazes for the Craft Potter*, Currie grid reference data.

---

### Chemistry overview
Oxide role reference and background on Seger / UMF formula and COE.

### Material Atlas
Visual grid of all registered materials with key oxide badges (K, Ca, Si).

---

## Adding your own data

Edit **`data.js`** only. The file is fully commented.

### Add a new ash material

```js
{
  id: 'orange-peel',        // unique key (letters, numbers, hyphens)
  name: 'Orange peel',      // display name
  cat: 'Fruit',             // must match a category tab name
  thumb: 'thumb-banana',    // CSS thumbnail class
  note: 'High K and P. XRF measured at 600°C ashing.',
  ox: {
    SiO2: 5.2,  Al2O3: 1.1, Fe2O3: 0.8,
    CaO: 14.0,  MgO: 3.5,   K2O: 38.0,
    Na2O: 1.2,  P2O5: 20.0
  }
}
```

Available thumbnail classes: `thumb-banana` `thumb-coffee` `thumb-tea` `thumb-rice` `thumb-egg` `thumb-wood`

### Add a new mineral ingredient

In `rawMaterialsBase` in `data.js`:

```js
'Nepheline Syenite': {
  SiO2: 61, Al2O3: 23, CaO: 0.5, MgO: 0.1,
  K2O: 4.5, Na2O: 9.8, Fe2O3: 0.1, P2O5: 0.1
}
```

### Add a benchmark glaze

In `benchmarkGlazes` in `config.js`:

```js
{
  id: 'bm-yourglaze',
  name: 'Your Reference',
  cone: '6',              // '06', '6', or '10'
  cluster: 'gloss',       // 'ash', 'iron', 'copper', 'matte', 'gloss'
  desc: 'Description of character.',
  color: '#7698aa',       // dot colour on chart
  umf: {
    SiO2: 3.5, Al2O3: 0.35, CaO: 0.55, MgO: 0.20,
    K2O: 0.18, Na2O: 0.07, Fe2O3: 0.01, P2O5: 0.01
  }
}
```

---

## Chemistry notes

### UMF / Seger formula
Standard ceramic chemistry normalisation. Flux group (RO + R₂O) is set to 1.000; all other oxides are expressed relative to it. This enables recipe comparison regardless of batch size or unit. This app uses molecular-weight-based calculation — the same method as Insight and other professional glaze software.

### COE
Thermal expansion coefficient estimated from UMF × Eppler coefficients.  
A guide for clay body compatibility, not a guarantee. Actual COE depends on cooling rate, crystallisation and glass structure.

### Stull Chart
Classifies predicted surface character by plotting SiO₂ UMF (X) against Al₂O₃ UMF (Y).  
Source: Daniel Rhodes / Stull (1912). Zone boundaries are approximate — firing conditions, application thickness and clay body all affect the actual result.

### Sensitivity analysis
Shows ΔUMF when a single ingredient increases by 5 wt%. Useful for understanding which materials most affect each oxide. Does not account for interaction effects between ingredients.

### Benchmark similarity
Euclidean distance in 6-dimensional UMF space (SiO₂, Al₂O₃, CaO, K₂O, Na₂O, MgO), converted to a 0–100% similarity score. A distance of 2.0 UMF units or more = 0% similarity. Use as a directional guide, not an absolute match.

---

## Data storage

All data is saved in browser `localStorage` under these keys:

| Key | Contents |
|---|---|
| `ashglaze_materials` | Materials array |
| `ashglaze_categories` | Category tab names |
| `ashglaze_experiments` | Experiments array |
| `ashglaze_glazes` | Saved glaze recipes |
| `ashglaze_state` | UI state (current page, filters, recipe in editor, etc.) |

**Photo storage:** Experiment photos are stored as base64 strings inside the experiment record. Large or many photos will increase localStorage usage. The typical browser limit is 5–10 MB total. If you hit the limit, export data manually and clear old photos.

**Backup:** Use your browser's developer tools (Application → Local Storage) to export data, or copy the JSON values to a text file.

---

## Important disclaimers

- This is a **research prototype**. All chemistry and predictions are indicative only.
- Benchmark UMF values are reference approximations, not certified analytical data.
- Do not use this tool alone to assess glaze safety, durability, leaching or food-contact suitability.
- XRF-measured ash compositions vary with ashing temperature, wash conditions and sample preparation.
- Always fire test tiles and verify results experimentally before production use.

---

## Roadmap

1. XRF CSV import → auto-populate material oxide fields
2. Firing curve logger (time/temperature data)
3. Crazing / shivering risk calculator (clay body COE input)
4. Currie grid overlay on Stull Chart
5. Export to CSV / PDF report
6. Firebase / Supabase cloud sync for multi-device access
7. Source tracking per analysis value (XRF vs. literature vs. supplier)
8. ML regression for surface prediction (requires sufficient firing data)
9. Full relational linking (Material ↔ Recipe ↔ Experiment ↔ Firing batch)
10. PWA packaging for offline mobile use

---

*ASH → GLAZE · Circular Ceramic Materials Lab · Local prototype · No data leaves your browser*
