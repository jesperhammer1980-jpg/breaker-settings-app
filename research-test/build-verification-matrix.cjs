"use strict";
// Inventory is generated from the app. Verification decisions below are manual.
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright-core");

const fields = ["ratings","poles","Io","Ir","tr","Isd","tsd","Ii","neutral","rating_plug","physical","calculation","documentation"];
const overrides = {
  "ComPacT NSX|TM-D": { Io:"V", Ir: "V", tr: "V", Isd:"V", tsd:"V", Ii: "V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 2.2": { Io:"V", Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"V", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 2.3": { Io:"V", Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"V", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic Vigi 4.2": { Io:"V", Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"V", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic Vigi 4.3": { Io:"V", Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"V", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 5.2 E": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 6.2 E": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic Vigi 7.2 E-AL": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 5.3 E": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic 6.3 E": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSX|MicroLogic Vigi 7.3 E": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSXm|TM-D": { Io:"V", Ir:"D", tr:"D", Isd:"V", tsd:"V", Ii:"D", ratings:"D", poles:"D", neutral:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NSXm|MicroLogic 4.1": { Io:"V", Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "ComPacT NS|MicroLogic 2.0": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", rating_plug:"D", physical:"D", calculation:"D", documentation:"D", ratings:"D", poles:"D" },
  "ComPacT NS|MicroLogic 5.0": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", physical:"D", calculation:"D", documentation:"D", ratings:"D", poles:"D" },
  "ComPacT NS|MicroLogic 6.0": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", physical:"D", calculation:"D", documentation:"D", ratings:"D", poles:"D" },
  "ComPacT NS|MicroLogic 7.0": { Io:"V", Ir:"D", tr:"V", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", physical:"D", calculation:"D", documentation:"D", ratings:"D", poles:"D" },
  "MasterPact MTZ|MicroLogic X": { Ir:"V", tr:"V", Isd:"D", tsd:"D", Ii:"D", neutral:"D", physical:"D", calculation:"D", documentation:"D", ratings:"D", poles:"D" },
  "Tmax XT|TMD": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|TMA": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Dip LS/I": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Dip LIG": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Dip LSI": { Ir:"V", tr:"D", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Dip LSIG": { Ir:"V", tr:"D", Isd:"V", tsd:"V", Ii:"V", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Touch": { Ir:"V", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Tmax XT|Ekip Hi-Touch": { Ir:"V", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Emax 2|Ekip Dip": { Ir:"V", tr:"V", Isd:"D", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Emax 2|Ekip Touch": { Ir:"V", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "Emax 2|Ekip Hi-Touch": { Ir:"V", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WA|ETU300 LSI": { Ir:"V", tr:"V", tsd:"V", Isd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WA|ETU300 LSIG": { Ir:"V", tr:"V", tsd:"V", Isd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WA|ETU600 LSI": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WA|ETU600 LSIG": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WA|ETU600 LSIG Hi-Z": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU15B": { Ir:"D", tr:"V", Isd:"V", tsd:"V", Ii:"V", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU25B": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU27B": { Ir:"V", tr:"V", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU45B": { Ir:"V", tr:"V", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU55B": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3WL|ETU76B": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU320 LI": { Ir:"D", tr:"D", Isd:"V", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU350 LSI": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU360 LSIG": { Ir:"V", tr:"V", Isd:"D", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU850 LSI": { Ir:"D", tr:"D", Isd:"D", tsd:"D", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU650 LSI": { Ir:"V", tr:"D", Isd:"D", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
  "3VA|ETU660 LSIG": { Ir:"V", tr:"D", Isd:"D", tsd:"V", Ii:"D", neutral:"D", rating_plug:"D", ratings:"D", poles:"D", physical:"D", calculation:"D", documentation:"D" },
};
for (const name of ["MicroLogic 2.2", "MicroLogic Vigi 4.2", "MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic 2.3", "MicroLogic Vigi 4.3", "MicroLogic 5.3 E", "MicroLogic 6.3 E"]) {
  overrides["ComPacT NSX|" + name].ratings = "V";
}
for (const name of ["TM-D", "MicroLogic 2.2", "MicroLogic Vigi 4.2", "MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic 2.3", "MicroLogic Vigi 4.3", "MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]) {
  overrides["ComPacT NSX|" + name].poles = "V";
}
for (const name of ["MicroLogic 2.0", "MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"]) {
  overrides["ComPacT NS|" + name].poles = "V";
}
for (const name of ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL", "MicroLogic 5.3 E", "MicroLogic 6.3 E"]) {
  overrides["ComPacT NSX|" + name].Io = "D";
}
for (const name of ["MicroLogic 5.2 E", "MicroLogic 6.2 E"]) overrides["ComPacT NSX|" + name].Ii = "V";
overrides["ComPacT NSX|MicroLogic Vigi 7.3 E"].Ii = "V";
overrides["ComPacT NSXm|MicroLogic 4.1"].poles = "V";
overrides["MasterPact MTZ|MicroLogic X"].poles = "V";
for (const name of ["TMD", "TMA", "Ekip Dip LS/I", "Ekip Dip LIG", "Ekip Dip LSI", "Ekip Dip LSIG", "Ekip Touch", "Ekip Hi-Touch"]) overrides["Tmax XT|" + name].Io = "V";
for (const name of ["Ekip Dip LS/I", "Ekip Dip LIG", "Ekip Dip LSI", "Ekip Dip LSIG", "Ekip Touch", "Ekip Hi-Touch"]) overrides["Tmax XT|" + name].poles = "V";
for (const name of ["Ekip Dip", "Ekip Touch", "Ekip Hi-Touch"]) overrides["Emax 2|" + name].Io = "V";
for (const name of ["Ekip Dip", "Ekip Touch", "Ekip Hi-Touch"]) overrides["Emax 2|" + name].poles = "V";
for (const name of ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG", "ETU600 LSIG Hi-Z"]) overrides["3WA|" + name].Io = "V";
for (const name of ["ETU15B", "ETU25B", "ETU27B", "ETU45B", "ETU55B", "ETU76B"]) overrides["3WL|" + name].Io = "V";
for (const name of ["ETU320 LI", "ETU350 LSI", "ETU360 LSIG", "ETU850 LSI", "ETU650 LSI", "ETU660 LSIG"]) overrides["3VA|" + name].Io = "V";
for (const name of ["ETU320 LI", "ETU350 LSI", "ETU360 LSIG", "ETU850 LSI", "ETU650 LSI", "ETU660 LSIG"]) overrides["3VA|" + name].poles = "V";
const csv = (s) => '"' + String(s ?? "").replaceAll('"','""').replace(/[\r\n]+/g," ") + '"';
const official = {
  "ComPacT NSX|TM-D": "DOCA0187EN-04 pp.155-158, TM-D 3P/4P thermal and magnetic tables; LVPED318033EN p.78 frame/rating selection; product C104TM032/C104TM050 4P4D; https://productinfo.se.com/compactnsxuserguide/doca0187-compact-nsx-user-guide/English/BM_ComPacT_NSX_DOCA0187_0000547863.xml/%24/TPC_TMDTripUnitFor3P_4PCircuitBreakers80_250A_354b1ab7_T000227045 ; https://www.se.com/sg/en/product/C104TM032/ ; https://www.se.com/id/en/product/C104TM050/",
  "ComPacT NSX|MicroLogic 2.2": "Schneider NSX micrologic 2.pdf p.1, Io table for 40/100/160/250 A; DOCA0140EN-03 MicroLogic 2; NNZ4765207-02 p.9; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/069Kj00000QjGE5IAN#page=1 ; https://productinfo.se.com/compactnsxlegacyuserguide/doca0140-compact-nsx-legacy-user-guide/English/BM_CompactNSXTwin_IEC_354b1ab7_T000226647.xml/%24/TPC_MicroLogic2ElectronicTripUnits_354b1ab7_T000227053",
  "ComPacT NSX|MicroLogic 2.3": "Schneider NSX micrologic 2.pdf p.1, Io table for 250/400/630 A; DOCA0140EN-03 MicroLogic 2; NNZ4765307-02 p.9; C4032D250 and C4032D400 compatible with NSX400/630; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/069Kj00000QjGE5IAN#page=1 ; https://www.se.com/my/en/product/C4032D250/ ; https://eshop.se.com/sa/c4032d400-trip-unit-micrologic-2-3-compact-nsx400-630-3-poles-electronic-basic-protections-400a-rating.html",
  "ComPacT NSX|MicroLogic Vigi 4.2": "DOCA0187EN-04 MicroLogic 4 sections; NNZ4766907-01 p.10, 100 A example; https://download.se.com/files?p_Doc_Ref=NNZ4766907&p_enDocType=Instruction+sheet#page=10 ; https://productinfo.se.com/compactnsxuserguide/doca0187-compact-nsx-user-guide/English/BM_ComPacT_NSX_DOCA0187_0000547863.xml/%24/TPC_MicroLogic4ElectronicTripUnits_354b1ab7_T000227077",
  "ComPacT NSX|MicroLogic Vigi 4.3": "DOCA0187EN-04 MicroLogic 4 sections; NNZ4767007-01 p.9, 570 A example and neutral selector; https://download.se.com/files?p_Doc_Ref=NNZ4767007&p_enDocType=Instruction+sheet#page=9 ; https://productinfo.se.com/compactnsxuserguide/doca0187-compact-nsx-user-guide/English/BM_ComPacT_NSX_DOCA0187_0000547863.xml/%24/TPC_MicroLogic4ElectronicTripUnits_354b1ab7_T000227077",
  "ComPacT NSXm|TM-D": "DOCA0096EN-03, p.15-16; https://media.distributordatasolutions.com/schneider_synd_rework/2024q1/documents/9f0f2b386b22f92442361d4b5edf70d91f1cf457.pdf#page=15",
  "ComPacT NSXm|MicroLogic 4.1": "DOCA0096EN-03, pp.18-21; LVPED221001EN B-18; https://productinfo.se.com/compactnsxmlegacyuserguide/doca0096-compact-nsxm-legacy-user-guide/English/BM_GAMBIT_Compact%20NSXm%20User%20Guide_354b1ab7_T000218042.xml/%24/TPC_GAMBIT_VTNSXm_NSXmELCB_EarthLeakageProtection_354b1ab7_T000218343",
  "MasterPact MTZ|MicroLogic X": "DOCA0102EN-12 pp.85, 107, 110, 112-114: common Ir/tr; 5/6/7 Isd/tsd/Ii; 2.0 X differs. Generic model does not identify hardware; https://productinfo.se.com/micrologicxuserguide/doca0102-micrologic-x/English/DOCA0102EN-12.pdf#page=107 ; https://productinfo.se.com/micrologicxuserguide/doca0102-micrologic-x/English/DOCA0102EN-12.pdf#page=110 ; https://productinfo.se.com/micrologicxuserguide/doca0102-micrologic-x/English/DOCA0102EN-12.pdf#page=114",
};
official["MasterPact MTZ|MicroLogic X"] += "; Schneider LVPED216026EN overview p.XVIII (PDF p.20) and selection tables: MTZ3 IEC H1 100 kA, H2 150 kA at 415 V; H3 not listed as MTZ3 IEC. Sensor rating, exact chassis, performance availability and control-unit variant remain unresolved; https://download.se.com/files?p_Doc_Ref=LVPED216026EN_WEB&p_File_name=LVPED216026EN.pdf#page=20 ; https://download.se.com/files?p_Doc_Ref=PNBCONTR0223EN&p_enDocType=Catalog#page=103";
official["MasterPact MTZ|MicroLogic X"] += "; IEC MTZ1 DOCA0100EN-08 and MTZ2/3 DOCA0101EN-09 p.12: 3P/4P frame availability only, independent of neutral protection and individual product configurations; https://productinfo.se.com/masterpactmtz1userguide/doca0100-mtz1-user-guide/English/DOCA0100EN-08.pdf#page=12 ; https://productinfo.se.com/masterpactmtz2-3userguide/doca0101-mtz2-3-user-guide/English/DOCA0101EN-09.pdf#page=12";
official["ComPacT NSX|TM-D"] += "; DOCA0187EN-04 Thermal-Magnetic Trip Unit Summary: no independent Io, Isd or adjustable tsd; https://productinfo.se.com/compactnsxuserguide/doca0187-compact-nsx-user-guide/English/BM_ComPacT_NSX_DOCA0187_0000547863.xml/%24/TPC_ThermalMagneticTripUnitSummary_354b1ab7_T000227044";
official["ComPacT NSXm|TM-D"] += "; DOCA0185EN-01 Circuit Breakers: Thermal Magnetic (TM-D) Protection: no independent Io, Isd or adjustable tsd; https://productinfo.se.com/compactnsxmuserguide/doca0185-compact-nsxm-user-guide/English/DOCA0185EN-00%20ComPacT%20NSXm%20User%20Guide_0000556629.xml/%24/TPC_GAMBIT_VTNSXm_GV4_NSXmELCB_ProtecTM_D3_4PCBs_354b1ab7_T000218335";
for (const name of ["MicroLogic 5.2 E","MicroLogic 6.2 E","MicroLogic Vigi 7.2 E-AL","MicroLogic 5.3 E","MicroLogic 6.3 E","MicroLogic Vigi 7.3 E"]) {
  official["ComPacT NSX|" + name] = "DOCA0141EN-03 pp.54-55, 58 and 60: Ir dial, tr, Isd, tsd and Ii; https://productinfo.se.com/compactnsxlegacymicrologic_5_6_7/doca0141-compact-nsx-legacy-micrologic-5_6_7/English/DOCA0141EN-03.pdf#page=58";
}
official["ComPacT NSXm|MicroLogic 4.1"] += "; DOCA0185EN-01 Earth-Leakage Circuit Breakers: one Ir dial and no separate Io control; neutral settings depend on rating; https://productinfo.se.com/compactnsxmuserguide/doca0185-compact-nsxm-user-guide/English/DOCA0185EN-00%20ComPacT%20NSXm%20User%20Guide_0000556629.xml/%24/TPC_GAMBIT_VTNSXm_NSXmELCB_EarthLeakageProtection_354b1ab7_T000218343";
official["ComPacT NSXm|MicroLogic 4.1"] += "; Schneider substitution guide 2021 p.21 (PDF p.31): 3P/4P product references at 25/50/100/160 A; poles only, frame naming varies between official sources; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000OuCpRQAV#page=31";
for (const name of ["TM-D", "MicroLogic 2.2", "MicroLogic Vigi 4.2", "MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic 2.3", "MicroLogic Vigi 4.3", "MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]) {
  official["ComPacT NSX|" + name] += "; Schneider NSX catalogue F-34/F-35/F-61 (PDF pp.2-3): 3P and 4P trip unit references for each modeled rating; 4P neutral variants remain separate; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/069Kj00000VroMTIAZ#page=2";
}
official["ComPacT NSX|MicroLogic Vigi 4.2"] += "; LVPED221001EN B-20: 40 A on NSX100/160/250, Io 18-40 A and fixed Ii 600 A; https://download.se.com/files?filename=Catalog&p_Doc_Ref=LVPED221001EN#page=53";
for (const name of ["MicroLogic 2.2", "MicroLogic Vigi 4.2", "MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL", "MicroLogic 2.3", "MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 4.3", "MicroLogic Vigi 7.3 E"]) {
  official["ComPacT NSX|" + name] += "; DOCA0188EN-03 pp.12-13: MicroLogic ratings and frame compatibility; 7.3 E 570/600 A source discrepancy remains; https://productinfo.se.com/compactnsxmicrologic_5_6_7/doca0188-compact-nsx-micrologic-5-6-7/English/BM_DOCA0188_ComPacT_NSX_MicroLogic%205_6_7_Trip_Units_0000559685.xml/%24/TPC_NSX_Micrologic567_RangeofMicrologicTripUnits_354b1ab7_T000224201";
}
for (const name of ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL", "MicroLogic 5.3 E", "MicroLogic 6.3 E"]) official["ComPacT NSX|" + name] += "; DOCA0141EN-03 p.54 versus Schneider NSX latest table p.1: 250 A and/or 630 A dial preset values conflict; https://productinfo.se.com/compactnsxlegacymicrologic_5_6_7/doca0141-compact-nsx-legacy-micrologic-5-6-7/English/DOCA0141EN-03.pdf#page=54 ; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000koiKoQAI#page=1";
for (const name of ["MicroLogic 5.2 E", "MicroLogic 6.2 E"]) official["ComPacT NSX|" + name] += "; LVPED221001EN p.47: Ii 1.5-15 x In in 0.5 x In steps at 40 A; https://download.se.com/files?filename=Catalog&p_Doc_Ref=LVPED221001EN#page=47";
official["ComPacT NSX|MicroLogic Vigi 4.2"] += "; NNZ4766907-01 p.10: 40 A neutral OFF or 100%, no half neutral; https://download.se.com/files?p_Doc_Ref=NNZ4766907&p_enDocType=Instruction+sheet#page=10";
for (const name of ["MicroLogic Vigi 4.2", "MicroLogic Vigi 4.3"]) official["ComPacT NSX|" + name] += "; LVPED217032EN p.53: all Io dials and fixed Ii; https://download.se.com/files?p_Doc_Ref=LVPED217032EN&p_File_Name=LVPED217032EN.pdf&p_enDocType=Catalog#page=53";
for (const name of ["MicroLogic 2.0", "MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"]) official["ComPacT NS|" + name] = "DOCA0217EN-00 long-time, instantaneous and short-time protection; DOCA0218EN-00 pp.59-63 (A/E): no separate Io, tr and Isd; https://productinfo.se.com/compactnsmicrologic/doca0217-compact-ns-micrologic-trip-unit-basic/English/DOCA0217EN_ComPacT%20NS_MicroLogic%20Basic_0000793890.xml/%24/MicB_Long-Time_Protection_0000631616 ; https://productinfo.se.com/compactnsmicrologic/viewer?docidentity=InstantaneousOvercurrentProtection-3E39C0AE&extension=xml&lang=en&manualidentity=DocumentTypeProductCategoryRangeNam-197CEA4A ; https://productinfo.se.com/compactnsmicrologic/doca0217-compact-ns-micrologic-trip-unit-basic/English/DOCA0217EN_ComPacT%20NS_MicroLogic%20Basic_0000793890.xml/%24/MicB_Short-Time_Protection_0000632188";
for (const name of ["MicroLogic 2.0", "MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"]) official["ComPacT NS|" + name] += "; LVPED221008EN F-4 and F-15: 3P/4P frame and trip-unit references; Icu and neutral are not verified by pole availability; https://download.se.com/files?p_Doc_Ref=LVPED221008EN&p_File_Name=LVPED221008EN.pdf&p_enDocType=Catalog#page=164 ; https://download.se.com/files?p_Doc_Ref=LVPED221008EN&p_File_Name=LVPED221008EN.pdf&p_enDocType=Catalog#page=175";
for (const name of ["MicroLogic 2.0", "MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"]) official["ComPacT NS|" + name] += "; DOCA0217EN Basic, DOCA0218EN A/E p.59 and DOCA0219EN P: IEC standard/low/high Ir dials and OFF plug; P electronic fine adjustment and OFF are not fully modelled, so Ir and rating plug remain D; https://productinfo.se.com/compactnsmicrologic/doca0217-compact-ns-micrologic-trip-unit-basic/English/DOCA0217EN_ComPacT%20NS_MicroLogic%20Basic_0000793890.xml/%24/MicB_Long-Time_Protection_0000631616 ; https://productinfo.se.com/compactnsmicrologicae/doca0218-compact-ns-micrologic-a-e/English/DOCA0218EN.pdf#page=59 ; https://productinfo.se.com/compactnsmicrologicp/doca0219-compact-ns-micrologic-p/English/BM_DOCA0219_ComPactNS_MicroLogic_P_User_Guide_0000671376.xml/%24/NS_MicP_Current_protection_longtime_protection_0000682041";
for (const name of ["TMD", "TMA"]) official["Tmax XT|" + name] = "ABB 1SDC210100D0206 08/2024 pp.3/19-3/20, available TMD/TMA phase settings and neutral variants; https://library.e.abb.com/public/946efedf6071472681c39488ef6b2f12/1SDC210100D0206_Tmax%20XT_IEC_EN_08_2024.pdf#page=57";
for (const name of ["MicroLogic Vigi 7.2 E-AL", "MicroLogic Vigi 7.3 E"]) official["ComPacT NSX|" + name] += "; LVPED221001EN p.58: Ir dial preset values (modelled in Io field); https://download.se.com/files?filename=Catalog&p_Doc_Ref=LVPED221001EN#page=58";
for (const name of ["Ekip Dip LS/I", "Ekip Dip LIG", "Ekip Dip LSI", "Ekip Dip LSIG"]) official["Tmax XT|" + name] = "ABB 1SDC210100D0206 08/2024 p.3/25 (PDF p.63): I1, t1, I2, t2 and I3 per frame; I4/t4 outside the 13-field matrix; XT6 630 A t1 remains unknown; https://library.e.abb.com/public/946efedf6071472681c39488ef6b2f12/1SDC210100D0206_Tmax%20XT_IEC_EN_08_2024.pdf#page=63";
for (const name of ["Ekip Touch", "Ekip Hi-Touch"]) {
  official["Tmax XT|" + name] = "ABB 1SDC210100D0206 08/2024 pp.3/50-3/51: I1 and protection curves; https://library.e.abb.com/public/946efedf6071472681c39488ef6b2f12/1SDC210100D0206_Tmax%20XT_IEC_EN_08_2024.pdf#page=88 ; ABB 9AKK108467A8630 pp.6,17: S OFF and I3 > I2; XT5 I3/t2 ranges conflict with IEC catalogue and remain D; https://library.e.abb.com/public/16cdb4ea80364ce4825b4b5183c721ba/9AKK108467A8630%20Protection%20settings%20setup%20for%20Ekip%20Touch%20Trip%20Units.pdf#page=6";
  official["Emax 2|" + name] = "ABB 1SDH001330R1002 Rev.A p.53: I1 steps, I1 < I2, protection curves; ABB 9AKK108467A8630 pp.6,17: S OFF and I3 > I2; https://library.e.abb.com/public/f1602351309540e0ab810222b2a71eea/1SDH001330R1002%20%281%29.pdf#page=53 ; https://library.e.abb.com/public/16cdb4ea80364ce4825b4b5183c721ba/9AKK108467A8630%20Protection%20settings%20setup%20for%20Ekip%20Touch%20Trip%20Units.pdf#page=17";
}
official["Emax 2|Ekip Dip"] = "ABB 1SDH001330R1002 Rev.A pp.20-24: I1 and t1 selector, LI/LSI/LSIG variants, S/I OFF; https://library.e.abb.com/public/f1602351309540e0ab810222b2a71eea/1SDH001330R1002%20%281%29.pdf#page=20";
for (const name of ["Ekip Dip LS/I", "Ekip Dip LIG", "Ekip Dip LSI", "Ekip Dip LSIG", "Ekip Touch", "Ekip Hi-Touch"]) official["Tmax XT|" + name] += "; ABB electrical diagrams 1SDM000068A0001 p.1 XT2/XT4, 1SDM000005A1001 p.1 XT5/XT6 and 1SDM000002A1001 p.1 XT7: 3P/4P for the relevant Dip/Touch groups; XT6 Touch is not modelled. Individual ratings, neutral, functions and product codes remain independent; https://library.e.abb.com/public/77d6d14fc0fc4fbf8e01f9518076e845/1SDM000068R0001.pdf#page=1 ; https://library.e.abb.com/public/517781e5b1b14c6fabe7b1c5a81c33f5/1SDM000005A1001_deenesfrit_F_Circuit%20diagram%20for%20XT5%2C%20XT6.pdf#page=1 ; https://library.e.abb.com/public/acdb8042afc744e3b07c6a94c08be59f/1SDM000002A1001.pdf#page=1";
for (const name of ["Ekip Dip", "Ekip Touch", "Ekip Hi-Touch"]) official["Emax 2|" + name] += "; ABB 1SDC200111L0201 Rev.A p.4 (PDF p.6): 3P/4P options for Dip/Touch/Hi-Touch; 1SDH001316R0002 Rev.C p.4 describes trip-unit variants, and ABB Emax 2 spares catalog p.9 identifies E1.2-E6.2 units. This does not verify neutral settings or each product code; https://library.e.abb.com/public/ba10134e99c64ce9b7718fb4d6e7a61a/1SDC200111L0201_Service%20Note_DR%20DMX%2C%20Megabreak%20to%20Emax%202_EN_Rev.A.pdf#page=6 ; https://library.e.abb.com/public/5efca98057dc4a5a9e4d278ec42c4f49/Emax2%20Spare%20Part%20Catalogue-20191014%28finalHR%29.pdf#page=9";
for (const name of ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG", "ETU600 LSIG Hi-Z"]) official["3WA|" + name] = "Siemens 3WA1 Equipment Manual 92310000002-08, p.80 (ETU300), pp.107-108 (ETU600): physical selector and electronic settings, Icw/Ics caps, neutral and ground fault; https://cache.industry.siemens.com/dl/files/061/109763061/att_1161596/v2/MAN_92310000002-08_en_en-US.pdf#page=81 ; https://cache.industry.siemens.com/dl/files/061/109763061/att_1161596/v2/MAN_92310000002-08_en_en-US.pdf#page=108";
for (const name of ["ETU15B", "ETU25B", "ETU27B", "ETU45B", "ETU55B", "ETU76B"]) official["3WL|" + name] = "Siemens 3WL 3ZX1812-0WL00-0AN4 pp.9-22--9-23 (PDF pp.107-108) and Siemens 3WL 3ZW1012-0WL11-0AB1 pp.8-21--8-23: overload and short-circuit parameters; ETU15B older revision has fewer Ir settings, fixed Ii for 25B/27B is a bound rather than exact; https://support.industry.siemens.com/cs/attachments/8912465/92399955174-06_online_202302071301137953.pdf#page=107 ; https://support.industry.siemens.com/cs/attachments/109761064/OI_92399965174-04_de-en_202302071511043002.pdf#page=92";
for (const name of ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG", "ETU600 LSIG Hi-Z"]) official["3WA|" + name] += "; 92310000002-08 pp.80, 85 and 105: overload Ir is referenced to In; e.SET is an alternate method for Ir, not separate Io; https://cache.industry.siemens.com/dl/files/061/109763061/att_1161596/v2/MAN_92310000002-08_en_en-US.pdf?download=true#page=86";
for (const name of ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG", "ETU600 LSIG Hi-Z"]) official["3WA|" + name] += "; Siemens test certificate TC0009 p.14: 3WA13 C Icu at 415 V is 150 kA 3P and 130 kA 4P. 3WA13 E 415 V differs between the certificate and 92310000002-08 technical table, so its Icu remains uncertain; this does not verify physical product availability. https://support.industry.siemens.com/cs/attachments/109818328/TC0009_202407181400065708.pdf#page=14 ; https://cache.industry.siemens.com/dl/files/061/109763061/att_1161596/v2/MAN_92310000002-08_en_en-US.pdf#page=462";
for (const name of ["ETU15B", "ETU25B", "ETU27B", "ETU45B", "ETU55B", "ETU76B"]) official["3WL|" + name] += "; 3ZX1812-0WL00-0AN4 p.9-22 and 3WL Stand 2006 p.9-25: overload Ir referenced to In, no separate Io; https://cache.industry.siemens.com/dl/files/465/8912465/att_829503/v1/3WL_Stand11_2006.pdf#page=100";
for (const name of ["ETU320 LI", "ETU350 LSI", "ETU360 LSIG", "ETU850 LSI", "ETU650 LSI", "ETU660 LSIG"]) official["3VA|" + name] = "Siemens 3VA27/3WL10 Equipment Manual L1V30499596002A_RS-AA_004, pp.68-71 (PDF 70-73), ETU3/6 parameters; ETU320/350 other frame sizes and ETU850 remain partially checked; https://support.industry.siemens.com/cs/attachments/109753821/MAN_L1V30499596002A_RS-AA_004_en_en-US.pdf#page=70 ; https://support.industry.siemens.com/cs/attachments/109753821/MAN_L1V30499596002A_RS-AA_004_en_en-US.pdf#page=71 ; https://support.industry.siemens.com/cs/attachments/109753821/MAN_L1V30499596002A_RS-AA_004_en_en-US.pdf#page=73";
for (const name of ["ETU320 LI", "ETU350 LSI", "ETU360 LSIG", "ETU850 LSI", "ETU650 LSI", "ETU660 LSIG"]) official["3VA|" + name] += "; 3VA IEC manual A5E03603177010-03 pp.115-132 (ETU320/350/850), 3VA27 manual pp.68-72 (ETU320/350/360/650/660): standard overload Ir references In, no separate Io. Rating plug and L OFF remain independent; https://cache.industry.siemens.com/dl/files/775/90318775/att_846642/v2/3VA_manual_molded_case_circuit_breakers_en_en-US.pdf?download=true#page=117 ; https://support.industry.siemens.com/cs/attachments/109753821/MAN_L1V30499596002A_RS-AA_004_en_en-US.pdf#page=70";
for (const name of ["ETU320 LI", "ETU350 LSI", "ETU360 LSIG", "ETU850 LSI", "ETU650 LSI", "ETU660 LSIG"]) official["3VA|" + name] += "; Siemens IEC manual A5E03603177010-03 pp.115-132 and LV10 2025 3VA27 p.2/74 (PDF p.78): 3P/4P ETU families; individual product availability, neutral and external N sensor remain separate; https://support.industry.siemens.com/cs/attachments/90318775/3VA_manual_molded_case_circuit_breakers_en_en-US.pdf#page=117 ; https://support.industry.siemens.com/cs/attachments/90318775/3VA_manual_molded_case_circuit_breakers_en_en-US.pdf#page=134 ; https://support.industry.siemens.com/cs/attachments/109750637/02_MoldedCaseCircuitBreakers_LV10_2025_EN_202412200153522186.pdf#page=78";
official["ComPacT NSX|MicroLogic Vigi 7.2 E-AL"] += "; DOCA0188EN-03 p.12: AL is alarm without trip; https://download.se.com/files?p_Doc_Ref=DOCA0188EN&p_enDocType=User+guide#page=12";
official["ComPacT NSX|MicroLogic Vigi 7.3 E"] += "; Schneider substitution and technical guide 2021 p.9: 570 A on NSX630; https://se.my.site.com/ckmContent/sfc/servlet.shepherd/document/download/069Kj00000Vmn0nIAB#page=19 ; product https://www.se.com/ng/en/product/C63N47E570/";
official["ComPacT NSX|MicroLogic Vigi 7.3 E"] += "; LVPED221001EN B-24 (PDF p.58): Ii 1.5-12 x In in 0.5 x In steps for modelled 400/570 A. The 600/570 A ratings conflict and Ir fine minimum remain unresolved; https://download.se.com/files?filename=Catalog&p_Doc_Ref=LVPED221001EN#page=58";
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve("test.html")).href);
    const data = await page.evaluate(() => DATA);
    const entries = [];
    const combinations = [];
    for (const series of data) for (const relay of series.relays) {
      const key = series.series + "|" + relay.name;
      const state = Object.fromEntries(fields.map(f => [f, overrides[key]?.[f] || "A"]));
      const source = official[key] || relay.sourceNote || "";
      const links = (series.docs || []).map(x => x[1]).join(" | ");
      let n = 0;
      for (const frame of series.frames.filter(f => !relay.frames || relay.frames.includes(f.frame))) {
        const ratings = relay.ratingsByFrame?.[frame.frame] || frame.ratings || [];
        for (const rating of ratings) for (const poles of frame.poles || []) {
          combinations.push([series.brand,series.series,relay.name,frame.frame,rating,poles,...fields.map(f=>state[f]),source,links]);
          n++;
        }
      }
      entries.push({brand:series.brand,series:series.series,name:relay.name,n,state,source,links});
    }
    const verified = entries.reduce((sum,e)=>sum+fields.filter(f=>e.state[f]==="V").length,0);
    const total = entries.length * fields.length;
    const summary = [
      "# Verifikationsmatrix: TEST",
      "",
      "Genereret inventar, ikke en attest for sikkerhed eller installations-egnethed.",
      "",
      "**V** = parameter kontrolleret mod primaerkilde for den specificerede afgraensning; **D** = delvist undersoegt eller kendt hul; **A** = afventer undersoegelse, herunder om parameteren overhovedet findes. Eksisterende sourceNote er ikke i sig selv bevis for verifikation. 'V' betyder ikke, at hele relaeet, neutralvariant eller den konkrete installation er verificeret.",
      "",
      "Naevner: én raekke pr. unik serie/relaetype og 13 kontrolfelter pr. raekke, ogsaa hvor funktionens anvendelighed endnu ikke er afklaret. Tallene er derfor en konservativ status for kontrolfelter, ikke en procentdel af individuelt fysisk verificerede traek, ratings eller installationer.",
      "",
      `- Helt verificerede relae-typer: 0/${entries.length} (0 %); fuld status kraever alle relevante felter og alle kombinationer.`,
      `- Dokumenteret V i kontrolfelter: ${verified}/${total} (${(verified/total*100).toFixed(2)} %); D og A er ikke taelt som verificeret.`,
      `- Mulige kombinationer som vist af appens datamodel: ${combinations.length}; dette er ikke bevis for at de alle findes fysisk.`,
      "- Kombinationslisten og kildehenvisninger findes i [CSV-matrixen](VERIFIKATIONSMATRIX-TEST-kombinationer.csv).",
      "",
      "V-felter er afgraenset til NSX TM-D Ir/tr/Ii; NSX MicroLogic 2.2/2.3 og Vigi 4.2/4.3 Io/Ir/tr/Isd/fast tsd-karakteristik/Ii/neutral; NSX MicroLogic 5/6/7 tr/Isd og Ii hvor alle viste ratings er dokumenteret; samt NSXm MicroLogic 4.1 Ir/tr/Isd/fast tsd-karakteristik/Ii. Drejeknap for 5/6 og 7.2 AL er D pga. kildekonflikter, og omfatter ikke Ir-keypad. For andre relaeer er Io, rating plugs, udfoerelsesspecifikke betingelser og hele systemets beregnings- og dokumentationsforloeb ikke regnet som fuldt verificeret alene ved disse kilder.",
      "For NSX MicroLogic 2.2/2.3, 5.2/5.3, 6.2/6.3 og Vigi 4.2/4.3 angaar ratings=V den dokumenterede kombination af frame og relaeets maerkestroem. For disse plus TM-D og Vigi 7.3 betyder poles=V udelukkende, at baade 3P og 4P er dokumenteret for de viste ratings. 4P-neutral, brydeklasse og oevrige indstillinger er selvstaendige felter. Vigi 7.2 AL ratings er D: 40 A mangler; poles er D pga. udfoerelsesforskelle. Vigi 7.3 ratings forbliver D pga. kildeforskel.",
      "For NSXm MicroLogic 4.1 betyder poles=V alene, at 3P og 4P findes ved 25/50/100/160 A i Schneiders produktreferencer. Framebetegnelserne varierer i producentens kilder; ratings/frame, neutral og konkret produkt forbliver D.",
      "For ComPacT NS MicroLogic 2.0/5.0/6.0/7.0 betyder Io=V, at en separat Io-funktion ikke findes; tr og Isd er kontrolleret. poles=V angaar udelukkende 3P/4P-udfoerelser. 2.0 har momentan funktion kaldet Isd og ingen separat Ii eller justerbar tsd; 5/6/7 har tsd-trin ved 10 x Ir. Ii for 5/6/7 er D fordi OFF ikke er modelleret og basic- og A/E-varianter har forskellige trin. Rating-plug OFF er ikke understøttet. Icu og 4P-neutral er ikke afklaret af poltabellen.",
      "For ABB Tmax XT TMD/TMA vedroerer Ir og Ii de 57 aktuelt modellerede phaseindstillinger I1 og I3 i ABB-tabellen. tr er en fast termisk karakteristik, og separat S/tsd findes ikke; neutral, tilgaengelige frame-/produktvarianter og hele beregningsforloebet er fortsat D.",
      "For Schneider NSX og NSXm TM-D angiver Io/Isd/tsd=V, at separate saadanne indstillinger ikke findes; den faste magnetiske karakteristik er ikke en justerbar tidsforsinkelse. Andre felter for NSXm TM-D forbliver uafklarede.",
      "For ABB Tmax XT Ekip Dip afgraenses V til de dokumenterede I1/I2/t2/I3-vaerdier og fravaer af I2/t2 paa LIG; t1 er delvist for LSI/LSIG pga. XT6 630 A. G/I4/t4 indgaar ikke selvstaendigt i de 13 felter, og neutral, fysisk variant og tilgaengelighed er ikke faerdigverificeret.",
      "For Tmax XT Ekip Dip LS/I/LIG/LSI/LSIG og Touch/Hi-Touch betyder poles=V udelukkende, at relevante XT2/XT4/XT5/XT6/XT7 diagrammer dokumenterer 3P og 4P for de modellerede relaegrupper (Touch ikke paa XT6). Det verificerer ikke de enkelte ratings, produktkoder, neutralvalg eller andre funktioner.",
      "For alle elleve ABB Tmax XT/Emax 2-relaetyper betyder Io=V alene, at de gennemgaaede standard-overbelastningsindstillinger ikke har en separat Io-indstilling: I1 indstilles direkte i forhold til In, eller som en angivet vaerdi. Det verificerer ikke rating-plug, L-disable, neutral, oevrige beskyttelser, fysisk variant eller hele relaeet.",
      "For ABB Touch/Hi-Touch paa Tmax XT og Emax 2 er alene I1-intervallet verificeret; alternative tidskurver, OFF, G, neutral og hardware forbliver uafklarede. Emax 2 Ekip Dip I1 og t1 er kontrolleret, men LI/LSI/LSIG og OFF er ikke identificeret. Kopiér er spaerret for alle fem relaeer.",
      "For Emax 2 Ekip Dip/Touch/Hi-Touch betyder poles=V kun, at 3P og 4P er dokumenterede muligheder for relaegrupperne og E1.2-E6.2; ekstern neutral til 3P, neutralindstillinger, konkrete produktnumre og alle ratings er selvstaendige felter.",
      "For Siemens 3WA ETU300 er kun Ir/tr/tsd verificeret; OFF og produktabhaengige Icw/Ics-graenser mangler for Isd/Ii. ETU600s udvidede e.SET, kurve og referencepunkt er ikke fuldt modelleret. Neutral/G/produkt er uafklaret; Kopiér er spaerret for alle fem 3WA-relaetyper.",
      "For Siemens 3WA og 3WL angiver Io=V udelukkende, at standard overbelastningsindstilling Ir refererer til In uden en separat Io-indstilling. For 3WA ETU600 er e.SET en alternativ metode til samme Ir, ikke dokumentation for fuld e.SET-modellering. Rating-plug, I0/jordfejlsfunktioner og alle oevrige felter forbliver uafhaengige.",
      "For Siemens 3VA ETU320/350/360/650/660/850 betyder Io=V kun, at standard-overbelastningsindstillingen Ir ikke har en separat Io-indstilling. Rating-plug, L OFF, neutral, faktisk produkt og de oevrige beskyttelsesfunktioner er ikke verificeret af dette felt.",
      "For Siemens 3VA ETU320/350/360/650/660/850 og Schneider MasterPact MTZ MicroLogic X betyder poles=V kun, at 3P og 4P er dokumenterede for de relevante relae-/bryderfamilier. Konkrete produktnumre, ratings, klassers tilgaengelighed og neutralbeskyttelse er uafhaengige, ikke faerdigverificerede felter.",
      "For Siemens 3WL er V afgraenset til de faelles dokumenterede ETU15/25/27/45-indstillingsfelter; ETU15 Ir er D pga. versionsforskelle. ETU25/27 Ii er en nedre graense og ikke en praecis vaerdi. ETU45 OFF/Ics-graense og 55/76 elektroniske intervaller er uafklarede; Kopiér er spaerret.",
      "For Siemens 3VA er V afgraenset til fravaer af S/tsd paa ETU320 og dokumenterede Ir/tr/tsd-vaerdier paa 3VA27 ETU360/650/660. OFF, alternative kurver, neutral/G, RCD820 og fysisk udfoerelse er ikke fuldt modelleret; Kopiér er spaerret.",
      "For MasterPact MTZ MicroLogic X omfatter V kun de faelles Ir- og tr-vaerdier. Isd/tsd/Ii i appen er 5/6/7-vaerdier og gaelder ikke generisk 2.0 X; model, oevrige funktioner og neutral er ikke identificeret. Kopiér er spaerret.",
      "",
      "| Fabrikat | Serie | Relæ | Kombinationer | " + fields.join(" | ") + " |",
      "|---|---|---|---:|" + fields.map(()=>"---").join("|") + "|",
      ...entries.map(e => "| "+[e.brand,e.series,e.name,e.n,...fields.map(f=>e.state[f])].join(" | ")+" |"),
      "",
      "## Kilder og status",
      ...entries.map(e=>`- **${e.brand} / ${e.series} / ${e.name}**: ${e.source || "Ingen kildehenvisning registreret"}. ${e.links ? "Seriens dokumentlink: "+e.links : ""} ${official[e.series+"|"+e.name] ? "" : "Kildehenvisningen er overtaget fra databasen, ikke genverificeret i denne matrix; praecist sidetal er ofte ikke registreret."}`),
      "",
      "## Aabne forhold",
      "- NSX MicroLogic 5/6 og 7.2 AL drejeknap: DOCA0141EN-03 s.54 angiver 250 A trin 150 A, mens Schneider NSX latest s.1 og DOCA0141EN-03 illustration s.15 angiver 160 A; for 630 A angiver kilderne 350/570 henholdsvis 360/560 A. TEST tilbyder kun faelles positioner, advarer og spaerrer Kopiér for de beroerte ratings. Hardwaregenerationen skal afklares. https://productinfo.se.com/compactnsxlegacymicrologic_5_6_7/doca0141-compact-nsx-legacy-micrologic-5-6-7/English/DOCA0141EN-03.pdf#page=54 ; https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000koiKoQAI#page=1",
      "- NSX Vigi 4.2 40 A 4P: NNZ4766907-01 s.10 dokumenterer OFF og fuld neutral, ikke N/2; TEST tillader ikke N/2. En produktside angiver imidlertid N/2 generisk, saa kontrol mod fysisk maerkning er noedvendig. https://download.se.com/files?p_Doc_Ref=NNZ4766907&p_enDocType=Instruction+sheet#page=10",
      "- ComPacT NS: officielle kataloger og produktdatablade afviger for NS2000/2500/3200 N/H Icu ved 415 V; kilde 34006 angiver 50 kA for NS2000N mens LVPED221008EN F-15 angiver 70 kA. NS1000 LB samt NS1250/1600 L/LB er ikke identificeret entydigt paa tvaers af generationer. TEST markerer Icu uafklaret, spaerrer Kopiér og skjuler cascading for disse valg. https://www.se.com/uk/en/product/34006/ ; https://download.se.com/files?p_Doc_Ref=LVPED221008EN&p_File_Name=LVPED221008EN.pdf&p_enDocType=Catalog#page=175 ; https://productinfo.se.com/0612ct0101_powerpact_mprcompact_catalog/0612ct0101-powerpact-m-p-r-compact-catalog/0612CT0101%20PowerPact%20M%20P%20R%20ComPacT%20Catalog/English/0612CT0101%20PowerPact%20MPR%20Catalog%20%28bookmap%29_0000145006.xml/%24/PowerPactM-P-AndR-FrameAndCompactNS-9F361D48",
      "- NSX Vigi 7.2 E-AL: 40 A er dokumenteret, men tilbydes ikke endnu; finjusteringens nedre graense og generationens poltilgaengelighed skal afklares. Den tidligere ratings=V-status byggede paa en ufuldstaendig oversigt og er korrigeret til D. Schneider 2021 substitution s.45: https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000OuCpRQAV#page=45",
      "- ABB Ekip Touch: ABB IEC-katalog 1SDC210100D0206 s.3/50-3/51 angiver XT5 I3 maks. 10 x In og t2 maks. 0,5 s; ABB 9AKK108467A8630 s.6 og 17 angiver for XT5 henholdsvis 15 x In og 0,8 s. Mulig variant-/markedsforskel er ikke afklaret. Ingen udvidelse foretages paa dette grundlag.",
      "- Schneider NSX MicroLogic 5/6 3P: valgfri ENCT-ekstern neutraltransformer er ikke identificeret; Kopiér er spaerret, indtil varianten og dens funktioner er afklaret.",
      "- NSXm TM-D: producenten beskriver et justerbart omraade; om det er trinloest, og om ikke-maerkede mellempositioner kan indstilles repeterbart, er ikke dokumenteret. Fire 160 A-tal er skalamaerker, ikke en bevist udtoemmende trintabel.",
      "- NSXm 4P: neutralvalget er ikke identificeret af appen. Kopiér er spaerret; fysisk neutralvariant skal fastlaegges.",
      "- NSX MicroLogic 2.2/2.3: 4P-neutralvaelger OFF / N/2 / N er dokumenteret i NNZ4765207-02 og NNZ4765307-02 side 9; TEST kraever eksplicit valg og beregner fasebaserede neutralvaerdier. Den officielle MicroLogic 2-Io-tabel dokumenterer alle aktuelt viste Io-skalaer, men fuld kontrol af tilgaengelige frame/rating-kombinationer mangler.",
      "- NSX TM-D 4P: 3D og 4D er forskellige konkrete produktvarianter. Den installerede udfoerelse kan ikke identificeres alene ved valget 4P; Kopiér spaerres, indtil neutralbeskyttelsen kan angives dokumenteret.",
      "- ABB Tmax XT TMD/TMA 4P: ABB angiver forskellige neutraludfoerelser; appen kan ikke identificere den monterede variant. Neutral er uafklaret, og Kopiér spaerres. 57 modellerede fasekombinationer er sammenholdt med ABB 1SDC210100D0206 s.3/19-3/20.",
      "- NSXm MicroLogic 4.1: Type A/AC skal udtrykkeligt vaelges; 30 mA giver 0 ms. ABB/Siemens er ikke blanketverificeret af denne kontrol. For NSXm AC 500 mA er der modstrid mellem DOCA0096EN-02 og LVPED221001EN s. B-14; appen viser kun deres faelles vaerdier, indtil hardwarevariant er afklaret.",
      "- NSX MicroLogic Vigi 4.3: NSX630 har 570 A frem for 630 A; Io-trin og fast Ii 6900 A er dokumenteret i LVPED217032EN side 53. Indbygget fejlstroemsindstilling skal udtrykkeligt vaelges.",
      "- NSX MicroLogic Vigi 7.3 E: NSX630 har 570 A, jf. Schneider teknisk guide s. 9 og C63N47E570. Ii-graensen for 570 A afventer afklaring pga. modstridende kilder; Kopiér spaerres. Vigi 7.2 E-AL er kun en fejlstroemsalarm uden automatisk udkobling, DOCA0188EN-03 s. 12.",
      "- ComPacT NS MicroLogic: den monterede rating-plug skal bekraeftes; OFF-plug er ikke modelleret. Neutral for 4P, Ig/tg for 6.0 samt fejlstroem og ekstern sensor for 7.0 er ikke modelleret og spaerrer Kopiér. 5.0/6.0-varianten er ikke identificeret, saa dens fulde Ii/OFF-opsætning spaerrer Kopiér.",
      "- Konkret modstrid for Vigi 7.3 E 570 A: Schneider LVPED221001EN s. 58 angiver 12 x In, mens Schneiders produktdatablad C6347E570 af 14. marts 2023 s. 1 angiver 11 x In. Katalog: https://download.se.com/files?filename=Catalog&p_Doc_Ref=LVPED221001EN#page=58 ; produktdatablad: https://www.bpx.co.uk/dbdocument/157433/C6347E570_Datasheet.pdf#page=1 . Version/hardware eller anden forklaring er ikke verificeret.",
      "- NSX MicroLogic 5/6/7: 4P-neutral er ikke modelleret, og MicroLogic 6 Ig/tg er ikke modelleret; Kopiér spaerres i disse tilfaelde. Ii 40 A 1,5-15 x In i 0,5-trin er dokumenteret i LVPED221001EN s.47. Ir-finjustering for 40/160 A er ikke faerdigmodelleret. tsd-referencepunkt skal stadig efterproeves.",
      "- 20 A NSXm TM-D er ikke fundet i den anvendte producenttabel. Oevrige mellemmaerker og konkrete billeder mangler for 16-125 A.",
      "- Eksisterende 4P, rating plugs, jordfejl, fast karakteristik og RCD maa ikke opfattes som verificeret paa grundlag af en generel seriekilde.",
      "- Der er endnu ikke udfoert en primaerkilderevision af alle fabrikanter og parametre; afventende status betyder ikke, at data er konstateret forkerte.",
    ].join("\n");
    const header = ["brand","series","relay","frame","rating_A","poles",...fields,"source_note_or_verified_source","series_documents"];
    fs.writeFileSync("VERIFIKATIONSMATRIX-TEST.md", summary+"\n");
    fs.writeFileSync("VERIFIKATIONSMATRIX-TEST-kombinationer.csv", [header,...combinations].map(row=>row.map(csv).join(",")).join("\n")+"\n");
    console.log(JSON.stringify({relayTypes:entries.length,fields:total,verifiedFields:verified,combinations:combinations.length}));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
