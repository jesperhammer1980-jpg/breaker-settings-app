# INTERN UNDERSOGELSE: XT2 Ekip Dip LSI, 100 A, 4P

Ikke en indstillingsanvisning. Ingen kontaktposition ma anvendes uden kontrol mod den konkrete relaversion og producentens originale instruktioner. Appen har intet neutralt valg, sa en faerdig 4P-anvisning kan ikke afledes af dens input.

Kilde: ABB 1SDH000721R0510 Rev. B, [original PDF](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf). Dokumentet angiver XT2/XT4 LSI/LSIG og IEC 100 A. Diagramnumre 3-8 er trykt inde i PDF-siderne 2-3, ikke PDF-sidetal. LSIGs G-bank er ikke en del af den valgte LSI-variant.

## Revisionsgraense og neutral

IEC, hele bryderen: ABB's [2025-2026 katalogindeks, trykt side 14/88-89, opslag 13/227](https://library.e.abb.com/public/5ee85277895d4f6ebb6d72fc108d9b6b/ABB_Teil2_Kap14_Anhang_Stand_10-2025_72dpi.pdf) angiver `1SDA100018R1` som XT2N 160 Ekip Dip LSI In=100 A 4P F F. ABB's [IEC-katalog for separat rele](https://catalogo-generale.abb.com/interruttori-scatolati-iec/accessori-interruttori-scatolati-iec/1SDA100135R1) angiver `1SDA100135R1` som Ekip Dip LSI 100 A XT2 4P. Kilderne godtgor deres individuelle beskrivelser, men ikke i sig selv hvilken udskiftelig udloser der faktisk er monteret i en given bryder.

ABB's [aeldre katalog 1SDC210033D0203, side 7/15](https://library.e.abb.com/public/9b9744c3ec8f472083605e1ade40ad8d/1SDC210033D0203_Tmax%20XT%20en.pdf) angiver `1SDA067105R1` som XT2N 160 Ekip LSI In=100 A 4P F F. [ABB eCatalog](https://empower.abb.com/ecatalog/ec/EN_CA/p/1SDA067105R1) kalder samme nummer Ekip LSI i beskrivelsen og Ekip DIP LSI i et specifikationsfelt. Det er derfor ikke tilstraekkeligt at bruge navnet alene som generationsidentifikation eller at antage, at et gammelt katalognummer dokumenterer et bestemt aktuelt frontpanel. Bekraeft releets faktiske maerkning og serienummer/revision hos ABB.

ABB's [XT2-XT4 Ekip Dip Trip Harmonization, 30. maj 2024](https://library.e.abb.com/public/3827475f8b1649dd9de3d5c0c08d0525/XT2-XT4%20Ekip%20Dip%20Trip%20Announcement.pdf) angiver en overgang, hvor aeldre Ekip LSI/LSIG har neutralindstilling via Ekip T&P/Connect, mens den opdaterede Ekip Dip-udforelse har fysisk DIP-neutralindstilling. Meddelelsens specifikke varenummereksempler er UL/CSA; de kan ikke bruges til at udlede et IEC-varenummer. Bekraeft identiteten pa den faktiske IEC-enhed for brug.

For den dokumenterede DIP-udforelse angiver figur 8 ON/100% som fabriksstandard og viser et eksempel ON/50%. ON/OFF og 50/100% er to separate kontakter. Ved In under 100 A er neutralindstillingen fast 100%; dette fastlaegger ikke i sig selv en fysisk 50/100-kontaktposition. Ved In 100 A viser diagrammet ON/50% og angiver ON/100% som standard. Aktuelle valg ma ikke udledes af fabriksstandarden. OFF betyder deaktiveret; 50/100-kontaktens aktuelle fysiske position ved OFF er ikke oplyst af brugeren.

ID er undersogelsens egne entydige ID'er fra venstre mod hojre, ikke ABB-kontaktnumre. Op/ned er aflaesning af tegningens mekaniske markor, ikke en antagelse om elektrisk kontaktstatus.

| ID | Gruppe / maerkning | Op | Ned | Kilde og status |
|---|---|---|---|---|
| N1 | N ON/OFF | Neutral ON | Neutral OFF | Fig. 8; retning vist. Aktuelt valg mangler i appen. |
| N2 | N 100%/50% | 100% | 50% | Fig. 8; vist eksempel ON/50%. Aktuelt valg mangler i appen. |
| L1 | I1 0,02 | Bidrag 0,02 | Intet bidrag | Fig. 3-4; eksempel 0,80: ned. |
| L2 | I1 0,04 | Bidrag 0,04 | Intet bidrag | Fig. 3-4; eksempel 0,80: ned. |
| L3 | I1 0,08 | Bidrag 0,08 | Intet bidrag | Fig. 4; eksempel 0,80: op. |
| L4 | I1 0,16 | Bidrag 0,16 | Intet bidrag | Fig. 3-4; eksempel 0,80: ned. |
| L5 | I1 0,32 | Bidrag 0,32 | Intet bidrag | Fig. 4; eksempel 0,80: op. |
| T1a | t1, venstre | Sammen med T1b: 36/60 s | Sammen med T1b: 3/12 s | Fig. 4, forstorret maerkning; se to-kontakttabel nedenfor. |
| T1b | t1, hojre | Sammen med T1a: 12/60 s | Sammen med T1a: 3/36 s | Fig. 4, forstorret maerkning; se to-kontakttabel nedenfor. |
| S1 | I2 1 | Bidrag 1 | Intet bidrag | Fig. 5; eksempel 3: op. |
| S2 | I2 1,5 | Bidrag 1,5 | Intet bidrag | Fig. 5; eksempel 3: ned. |
| S3 | I2 2 | Bidrag 2 | Intet bidrag | Fig. 5; eksempel 3: op. |
| S4 | I2 5,5 | Bidrag 5,5 | Intet bidrag | Fig. 5; eksempel 3: ned. |
| T2a | t2, venstre | Sammen med T2b: 0,2/0,4 s | Sammen med T2b: 0,05/0,1 s | Fig. 5, forstorret maerkning; se to-kontakttabel nedenfor. |
| T2b | t2, hojre | Sammen med T2a: 0,1/0,4 s | Sammen med T2a: 0,05/0,2 s | Fig. 5, forstorret maerkning; se to-kontakttabel nedenfor. |
| C1 | S-kurve I²t | ON i 0,1 s-eksempel | Symbolet for den anden kurve ses, men OFF-retning kraever bekraeftelse | Fig. 5: op ved eksplicit I²t ON-eksempel; komplet OFF-beskrivelse ikke fundet. |
| I1 | I3 1 | Bidrag 1 | Intet bidrag | Fig. 6; eksempel 7: ned. |
| I2 | I3 1,5 | Bidrag 1,5 | Intet bidrag | Fig. 6; eksempel 7: op. |
| I3 | I3 2 | Bidrag 2 | Intet bidrag | Fig. 6; eksempel 7: ned. |
| I4 | I3 5,5 | Bidrag 5,5 | Intet bidrag | Fig. 6; eksempel 7: op. |

Figur 8 angiver neutralbeskyttelse fast 100% ved In under 100 A; det konkrete eksempel In 100 A er derfor ikke omfattet af den begraensning. Ingen neutralvalg ma antages som en faktisk installeret indstilling ud fra ABBs default eller fig. 8-eksempel.

## Tidskode aflaest fra frontmaerkningen

Raekkefoelge er venstre/hojre kontakt. `N` er mekanisk nederst; `O` er overst. Skemaet nedenfor er visuel aflaesning af sorte firkanter ved de trykte vaerdier i fig. 4 og 5, ikke interpolation. Fig. 4's 12 s-eksempel og fig. 5's 0,1 s-eksempel matcher begge `N/O`.

| Kontaktstilling | t1 ved 3 x I1, fig. 4 | t2, fig. 5 |
|---|---|---|
| N/N | 3 s | 0,05 s |
| N/O | 12 s | 0,1 s |
| O/N | 36 s | 0,2 s |
| O/O | 60 s | 0,4 s |

## OFF og aabne sporgsmaal

ABB's IEC-katalog 1SDC210100D0206 side 3/25 opregner OFF for I2 og I3, og figur 4-6 viser 0 ved den nederste side af kontaktomraadet. Jeg har ikke fundet en eksplicit figur i denne revision, der afbilder hele I2- eller I3-banken i OFF med tilhorende tekst. `alle fire nederst = OFF` er derfor en sandsynlig aflaesning, ikke verificeret som fysisk anvisning, og prototypen ma ikke tegne OFF-positioner.

| Funktionstilstand | Hvad producentkilderne dokumenterer | Fysisk bankkode |
|---|---|---|
| I2 aktiv, I3 aktiv | Fig. 3 beskriver parameterinkonsistens ved L = S, L = I eller S ≥ I. ABB's diagram skal bruges for den praecise revision. | Kun eksempelpositioner i fig. 5 og 6 er direkte sammenlignet her. |
| I2 OFF, I3 aktiv | OFF er opregnet i IEC-katalogets indstillingstabel. | Samlet OFF-bank ikke eksplicit vist i de gennemgaaede figurer. |
| I2 aktiv, I3 OFF | OFF er opregnet i IEC-katalogets indstillingstabel. | Samlet OFF-bank ikke eksplicit vist i de gennemgaaede figurer. |
| I2 OFF, I3 OFF | OFF findes for begge funktioner; dette er ikke i sig selv dokumentation for passende aktiv kortslutningsbeskyttelse. | Samlede OFF-bankstillinger og kombination skal bekraeftes. |

Kontakt ABB Technical Support med `1SDA100018R1`, `1SDA100135R1` og den faktiske enheds serienummer/revision: (1) Bekraeft fysisk neutral-DIP og sammenhaeng mellem bryder-/udlosernumre for IEC; (2) bekraeft OFF-bankens fire mekaniske stillinger for I2 og I3; (3) bekraeft I²t OFF som mekanisk stilling samt eventuelle afhaengigheder ved S OFF; (4) bekraeft at alle fire tidskoder ovenfor og fig. 8 gaelder for den konkrete LSI-variant; (5) bekraeft om den anden neutral-DIP har nogen kraevet stilling, naar N er OFF, eller ved In < 100 A.
