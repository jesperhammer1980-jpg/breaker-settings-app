# INTERN UNDERSOGELSE: XT2 Ekip Dip LSI, 100 A, 4P

Ikke en indstillingsanvisning. Ingen kontaktposition ma anvendes uden kontrol mod den konkrete relaversion og producentens originale instruktioner. Appen har intet neutralt valg, sa en faerdig 4P-anvisning kan ikke afledes af dens input.

Kilde: ABB 1SDH000721R0510 Rev. B, [original PDF](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf). Dokumentet angiver XT2/XT4 LSI/LSIG og IEC 100 A. Diagramnumre 3-8 er trykt inde i PDF-siderne 2-3, ikke PDF-sidetal. LSIGs G-bank er ikke en del af den valgte LSI-variant.

## Revisionsgraense og neutral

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
| T1a | t1, venstre | Afhaenger af T1b | Afhaenger af T1b | Fig. 3-4: to-kontaktkode for 3/12/36/60 s. Fuld kode skal dobbelttjekkes visuelt. |
| T1b | t1, hojre | Afhaenger af T1a | Afhaenger af T1a | Fig. 3-4: 12 s-eksemplet ses; fuld kode endnu ikke verificeret. |
| S1 | I2 1 | Bidrag 1 | Intet bidrag | Fig. 5; eksempel 3: op. |
| S2 | I2 1,5 | Bidrag 1,5 | Intet bidrag | Fig. 5; eksempel 3: ned. |
| S3 | I2 2 | Bidrag 2 | Intet bidrag | Fig. 5; eksempel 3: op. |
| S4 | I2 5,5 | Bidrag 5,5 | Intet bidrag | Fig. 5; eksempel 3: ned. |
| T2a | t2, venstre | Afhaenger af T2b | Afhaenger af T2b | Fig. 5: to-kontaktkode for 0,05/0,1/0,2/0,4 s; fuld kode mangler uafhaengig kontrol. |
| T2b | t2, hojre | Afhaenger af T2a | Afhaenger af T2a | Fig. 5: 0,1 s ON-eksemplet ses; fuld kode endnu ikke verificeret. |
| C1 | S-kurve I²t | Retning skal verificeres | Retning skal verificeres | Fig. 5 viser ON-eksempel og kurvesymbol, men fuld ON/OFF-kode er ikke uafhaengigt verificeret. |
| I1 | I3 1 | Bidrag 1 | Intet bidrag | Fig. 6; eksempel 7: ned. |
| I2 | I3 1,5 | Bidrag 1,5 | Intet bidrag | Fig. 6; eksempel 7: op. |
| I3 | I3 2 | Bidrag 2 | Intet bidrag | Fig. 6; eksempel 7: ned. |
| I4 | I3 5,5 | Bidrag 5,5 | Intet bidrag | Fig. 6; eksempel 7: op. |

Figur 8 angiver neutralbeskyttelse fast 100% ved In under 100 A; det konkrete eksempel In 100 A er derfor ikke omfattet af den begraensning. Ingen neutralvalg ma antages som en faktisk installeret indstilling ud fra ABBs default eller fig. 8-eksempel.

OFF-koder og alle kombinationer, herunder fuld t1/t2/I²t-matrix, skal bekraeftes direkte mod relevant revision og variant. Appens valg af frame, relay, In og poltal fastlaegger ikke et fuldstaendigt produktnummer/revision; det skal afklares for en produktionsanvisning. Automatisk og manuelt skal sammenlignes pa faktisk valgt vaerdi, og appens eksisterende strukturerede fejlstatus skal spaerre grafikken. Prototypefilen er statisk og indeholder bevidst ukendte positioner.
