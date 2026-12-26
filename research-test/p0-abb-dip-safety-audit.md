# P0: ABB fysisk DIP-grafik

Status: TEST-rettelsen er offentliggjort og testet paa den faste TEST-adresse. LIVE-sikkerhedsrettelsen er godkendt, udgivet som v6.46.2 og verificeret offentligt. Ingen paastand om, at en elektrisk installation er sikker eller korrekt indstillet.

## Historik og aktuel adfaerd

- `247d790` indfoerte TEST-grafikken. `0a15988` udgav den i LIVE v6.46. Koden fremstillede additive sumdele som grafiske ON/OFF-stillinger og tegnede OFF som alle inaktive bidrag uden selvstaendig mekanisk verifikation.
- Den davarende grafiske mapping omfattede Ekip Dip LS/I paa XT2/XT4/XT5/XT6 og Ekip Dip LSI/LSIG paa XT2/XT4. LIG havde ingen grafisk layouttabel. Afhaengigt af valgene blev I1, I2, I3 og, for LSIG, I4 vist. Tid og S/I blev vist som tekst uden en selvstaendigt verificeret fysisk position. Kilde i `0a15988`: `ABB_DIP_GRAPHIC_LAYOUTS`, `dipSwitchStates`, `dipBankHtml`, `renderDipSwitchGuide`.
- `02763d2` fjernede `dipSwitchGuide`-beholderen fra LIVE `index.html`. `dbd12bc` aendrede siden ABB-parameterkontrollen i LIVE v6.46.1. Den aktuelle offentlige LIVE har ingen grafikbeholder, og browserkontrollen viser ikke fysiske DIP-positioner. Den gamle generiske generator findes dog stadig i `app.js`; indsattelse af en tilsvarende DOM-beholder kan genaktivere den. Dette er en latent risiko, ikke bevis for at den vises paa nuvaerende LIVE.
- `cb7f2c4` indfoerte senere en afgraenset TEST-illustration: XT2 Ekip Dip LSI, 4P, 100 A, I1=80 A, I2=300 A, I3=700 A og t2=0,1 s I²t ON, efter brugerbekraeftelse af fronttype og neutralvalg. Den offentlige TEST gengav den 25. december 2026 tyve grafiske kontaktpositioner ved en reproduceret 80/300/700 A-konfiguration, selv om kildegrundlaget ikke verificerer hele den konkrete IEC-front. TEST havde en advarsel om ikke at bruge illustrationen som anvisning, men den mekaniske grafik kunne stadig misforstaas.

## Producentkontrol

ABB [1SDH000721R0510 Rev. B](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf), PDF-side 2-3, trykte figurer 3-8, omfatter XT2/XT4 Ekip Dip LSI/LSIG. Figur 4 viser eksemplet I1=0,4+0,08+0,32=0,8 x In og t1=12 s; figur 5 I2=1+2=3 x In og t2=0,1 s I²t ON; figur 6 I3=1,5+5,5=7 x In; figur 7 I4=0,2+0,25=0,45 x In; figur 8 neutraleksempel ON/50 %. De konkrete eksempler og talraekker dokumenterer ikke alle alternative mekaniske stillinger eller enhver fysisk relae- og frontrevision.

| Kontaktomraade | Hvad der er afgraenset i kilderne | Mangler foer fysisk grafik |
|---|---|---|
| Neutral N1/N2 | Figur 8 viser eksempel ON/50 %; ved In under 100 A angives fast 100 %. | Aktuelt valg, praecis IEC 100 A-front/revision, OFF og alle positioner paa den konkrete hardware. |
| I1 L1-L5 | Figur 4 viser konkret eksempel 0,8 x In og additive maerkninger. | Uafhaengig dokumentation af samtlige alternative mekaniske kontakter/stillinger paa den praecise front. |
| t1 T1a/T1b | Figur 4 viser 12 s-eksemplet og trykte tidskoder. | Sammenhaeng mellem korrekt frontrevision, alle tidskoder og faktisk mekanisk position for den monterede enhed. |
| I2 S1-S4 | Figur 5 viser 3 x In-eksemplet og de additive maerkninger. | Samtlige alternative mekaniske stillinger og fysisk OFF for den konkrete variant. |
| t2 T2a/T2b og I²t C1 | Figur 5 viser 0,1 s og I²t ON-eksemplet. | Uafhaengig OFF-retning og alle samspil mellem tidsvalg og I²t paa den konkrete front. |
| I3 fire kontakter | Figur 6 viser 7 x In-eksemplet og de additive maerkninger. | Alle alternative mekaniske stillinger og OFF for den konkrete variant. |
| I4 G-bank | Figur 7 viser 0,45 x In og additive vaegte 0,2/0,25/0,55 for LSIG. | Hele den fysiske mapping og OFF maa ikke udledes alene af summerne; G findes ikke paa LSI-fronten. |
| LS/I-funktionsvaelger og XT5/XT6 | ABB [IEC-katalog 1SDC210100D0206, side 3/22-3/25](https://library.e.abb.com/public/946efedf6071472681c39488ef6b2f12/1SDC210100D0206_Tmax%20XT_IEC_EN_08_2024.pdf#page=60) beskriver LS/I og indstillingsomraader. | Variant- og revisionsspecifik mekanisk raekkefoelge, vaelgerretning og OFF for alle viste modeller er ikke fastlagt af den gamle appgrafik. |

ABB's [2024-harmoniseringsmeddelelse](https://library.e.abb.com/public/3827475f8b1649dd9de3d5c0c08d0525/XT2-XT4%20Ekip%20Dip%20Trip%20Announcement.pdf) viser en LSI-front ved 160 A og beskriver versionsforskelle. Den identificerer ikke den faktisk monterede IEC 100 A-front i appen. Kontaktvis kildeaflaesning, originaludsnit og produktidentifikationsgraenser fremgaar af [frontaudit](abb-xt2-lsi-front-2024-audit.md). Fig. 3 viser visuelt S >= I som inkonsistens; tekstlaget udtraekker S > I. Appens eksisterende I2 >= I3-spaerring bevares.

## Konsekvens og afgraensning

Hvis en bruger benytter en forkert fysisk stilling, kan den virkelige beskyttelsestaerskel, tidsforsinkelse, kurve, neutral- eller jordfejlsfunktion afvige fra beregning og dokumentation. Fejl kan medfoere manglende eller for sen udloesning eller uoensket udloesning. Risiko og installationsegnethed kan ikke afgoeres uden konkret bryder og installation. Der er ikke paavist en faktisk haendelse.

Den gamle generator beregnede selvstaendige praesentationskort fra indstillingsdata; funktionen aendrede ikke bevidst beregningsresultat eller Kopiér-tekst. Commit `0a15988` indeholdt dog ogsaa andre kodeaendringer, herunder AUTO-faktor og Ir, saa en generel paastand om identiske beregninger kan ikke alene udledes heraf. Den isolerede LIVE-kandidat sammenlignedes derfor med offentlig LIVE for 80 ABB tilstande: tabel, dokumentation og Kopiér-status var identiske. Lokal TEST sammenlignedes med forrige offentlige TEST for 844 ABB tilstande inkl. vaelgere: samme tabel, dokumentation og Kopiér-status. Det er regression, ikke fuld producentgodkendelse af alle data.

Schneider og Siemens: ingen fysisk DIP-positionsgenerator fundet i LIVE/TEST-koden; automatiseret renderkontrol fandt ingen saadan grafik i de gennemgaaede relaegrupper. Dette er ikke dokumentation for, at alle numeriske indstillinger er producentverificerede.

## Rettelser og test

- Offentlig TEST erstatter grafikken med en tekstadvarsel og link til ABB-instruktion for XT2/XT4 LSI/LSIG eller ABBs IEC-katalog for oevrige Tmax XT Ekip Dip. De tidligere illustrationskontroller skjules. Beregningsmotoren og Kopiér-logikken aendres ikke.
- Godkendt LIVE-rettelse: [p0-live-dip-disabled.patch](p0-live-dip-disabled.patch) stopper generatoren selv ved en senere indsat DOM-beholder og fjerner kaldet fra `render`. Den blev udgivet som LIVE v6.46.2 i commit `3b2381992a76997592d5e69ce7173526f370e370`; forrige commit `e857292a5100f4de4d27067ba0e6b0494c6e1b50` bevarer rollback-punktet. TEST-versionsmaerkning blev opdateret uden at promovere TEST-beregninger.
- Publiceret LIVE: 905 render-/valgtilstande uden fysisk kontaktgrafik. Isoleret LIVE-kandidat: 905 tilstande, 80 ABB og 27 Schneider/Siemens resultat-/dokumentationssammenligninger samt test med kunstigt indsat DOM-beholder: bestaet.
- Offentlig TEST: original XT2-eksempel havde 20 kontakter foer rettelsen og nul efter; 905 grafik-/valgtilstande paa den opdaterede offentlige TEST og 844 lokale beregnings-/dokumentationssammenligninger bestod. ABB Dip fire varianter/fem frames, XT6 t1, ABB TMD/TMA, NSX 5/6/7, Siemens 3VA, 46 relaegrupper samt `node --check app-test.js` bestod. `node --check` bestod ogsaa for LIVE-kandidaten i den temporaere kopi. LIVE-forside og `app.js` havde uændrede indholdshashes efter TEST-deployment; statistik-API svarede med `vercel-kv/upstash-redis`.
- Efter godkendt LIVE-udgivelse: offentlig LIVE v6.46.2, `app.js?v=6.46.2`, historik, gyldig og ugyldig Kopiér, dokumentation, kunstigt indsat DOM-beholder og 905 grafiktilstande bestod. Offentlig TEST v6.46.2 bestod 905 grafiktilstande og XT2-eksemplet. `/admin-stats` og `/api/stats` svarede, sidstnaevnte med `vercel-kv/upstash-redis`. P0 vedroerende grafikken er lukket; oevrige producentdata er ikke dermed fuldt verificeret.
