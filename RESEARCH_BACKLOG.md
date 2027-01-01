# Ash Glaze Lab — daily research backlog

One theme per day. Verify against a real source (Glazy, Digitalfire, manufacturer analysis, textbook), update the app only when the source supports it, add/adjust a test, run tests, partner-check (ネコ) the change, push to GitHub, refresh the PC zip, and log the day here.

## Queue
- [x] Wood ash compositions by species (typical CaO/K2O/SiO2 ranges) vs current defaults
- [x] Rice straw ash / rice husk ash analysis vs current values
- [ ] Feldspar analyses (potash vs soda) vs current values
- [ ] Kaolin / ball clay analyses vs current values
- [ ] Whiting, dolomite, talc theoretical vs practical values
- [ ] Silica and alumina sources; LOI handling check
- [ ] UMF target ranges for cone 6 / cone 10 ash glazes (Stull chart regions)
- [ ] Thermal expansion coefficients (COE) per oxide vs published tables
- [ ] Iron oxide / titanium effects and limits in ash glazes
- [ ] Boron sources (frits) commonly used with ash; analyses
- [ ] Usability: mobile layout check
- [ ] Usability: data export/import round-trip check
- [ ] Usability: error messages when recipe totals are off

## Log
- 2026-12-31: Backlog created. Fixes already in: COE, P2O5 classification, Stull regions, recipe-breaking bugs, JSON backup, 20 chemistry tests. Eggshell CaO 91% is post-calcination value (she calcines before weighing) — keep.
- 2027-01-01: Wood ash. Sources: PMC wood ash table (CaO46.7 SiO2 7.8 K2O9.6 MgO7.47 LOI14.2), MDPI 2026 biomass wood ash (CaO38.8 K2O11.2 SiO2/Al2O3 ~4.1 each), Montmollin oak (CaO37.97 K2O10.56 SiO2 5.45 LOI31.61). Changed default SiO2 12->6, CaO 22->40, K2O 12->10.5, MgO 3->4, Na2O 2->0.7, P2O5 1.5->3 (sum 67.9, LOI room); note warns species/washing/LOI variation, do not rely on single default for final firing. Tests all pass (+3 wood/eggshell checks). ネコ確認済み.
- 2027-01-02: Rice straw/husk ash. Sources: Guzmán et al. Cerâmica 2015 straw 800°C/2h (SiO2 79.62 K2O 10.53 CaO 2.80 P2O5 1.61), PMC multi-country husk table Japan (SiO2 91.6 K2O 2.54 CaO 0.58; typical SiO2 87–97). Added rice-straw & rice-husk defaults; rice bran kept distinct, marked unverified. Tests all pass (+3). ネコ確認済み.
