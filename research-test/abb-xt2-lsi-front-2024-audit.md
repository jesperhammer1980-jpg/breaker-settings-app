# XT2 Ekip Dip LSI: kontrol af fysisk front, 2024-foto

Status: RESEARCH, IKKE EN INDSTILLINGSANVISNING. Ingen integration, ingen TEST- eller LIVE-aendringer. Denne rapport praeciserer og korrigerer usikkerheder i den tidligere kontakttabel, uden at aendre prototypen.

## Rettelse: figur 3 og PDF-tekstlag

Den originale ABB-PDF 1SDH000721R0510 Rev. B, PDF-side 2, figur 3 viser visuelt **L = S, L = I eller S ≥ I**. Se [forstørret originaludsnit](screenshots/abb-fig3-parameterinkonsistens-original.png), rasteriseret direkte fra PDF-siden. Pypdf's tekstudtræk fra samme side returnerer derimod `L = S or L = I or S > I`. Tekstlaget gengiver således ikke den synlige lighedsstreg. Den tidligere version af denne rapport konkluderede fejlagtigt, at originalen skrev S > I; dette trækkes tilbage. Appens eksisterende spærring ved I2 ≥ I3 er ikke ændret.

## Evidensklasser

- **Dokumenteret fysisk kontakt/position:** en synlig kontakt og dens mekaniske stilling i en angiven ABB-figur, fx de konkrete eksempler i fig. 4-6 og neutral-eksemplet i fig. 8. 2024-fotoet viser LSI-frontens overordnede rækkefølge på en 160 A-enhed.
- **Teknisk udledning:** overførsel fra 160 A-fotoet eller fælles LSI/LSIG-illustration til en bestemt IEC 100 A-enhed, eller afledning af en anden kombination fra additive mærkninger. En udledning er ikke en selvstændigt fotograferet og verificeret kontaktstilling.
- **Ukendt:** en position, fysisk frontrevision eller konkret forbindelse mellem monteret enhed og bestillingsnummer, som ovenstående kilder ikke dokumenterer tilstrækkeligt. Den må ikke fremstilles som verificeret.

Der er foretaget fornyet søgning i ABBs produktside, dokumentbibliotek og katalogopslag. Der er ikke fundet et entydigt producentfoto eller en produktionstegning af 1SDA100135R1 med læsbare fysiske kontaktmærkninger. ABBs produktside har et billede med anden synlig rating og relætype, jf. nedenfor. [ABB 2024-foto sammenholdt med den eksisterende prototype](screenshots/abb-2024-vs-prototype.png); [manualens figurer sammenholdt med prototypen](screenshots/sammenligning.png). Billederne har forskellige konfigurationer og er alene forskningsmateriale.

## Kilder og billedgrundlag

- [ABB XT2-XT4 Ekip Dip Trip Harmonization, 30. maj 2024, side 2](https://library.e.abb.com/public/3827475f8b1649dd9de3d5c0c08d0525/XT2-XT4%20Ekip%20Dip%20Trip%20Announcement.pdf): foto af front maerket Ekip Dip LSI og In 160 A; tekst om fysisk neutral-DIP. Varenummereksemplerne i meddelelsen er UL/CSA, ikke identifikation af en IEC 100 A-enhed.
- [ABB 1SDH000721R0510 Rev. B](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf): trykte figurer 3-5 paa PDF-side 2 og 6-8 paa PDF-side 3. Manualen omfatter XT2/XT4 Ekip Dip LSI/LSIG og viser IEC 100 A i tabellerne; den faelles illustration har G-bank.
- [ABB produktside 1SDA100135R1](https://catalogo-generale.abb.com/interruttori-scatolati-iec/accessori-interruttori-scatolati-iec/1SDA100135R1): beskrivelse IEC XT2 Ekip Dip LSI 100 A 4P. Sidens [produktbillede](https://cdn.productimages.abb.com/9IBA255277_400x400.png) viser imidlertid en front maerket 160 A og Ekip Dip LS/I. Det er ikke bevis for den beskrevne LSI 100 A-variants front; billedtekstens varenummer er utilstraekkeligt.
- [ABB 2025-26 katalog, PDF-side 90, trykt 14/89](https://library.e.abb.com/public/5ee85277895d4f6ebb6d72fc108d9b6b/ABB_Teil2_Kap14_Anhang_Stand_10-2025_72dpi.pdf#page=90): 1SDA100018R1, XT2N 160 Ekip Dip LSI In 100 A 4P. Dette er en komplet bryders katalogidentitet, ikke dokumentation for dens fotograferede front eller for en bestemt installeret udlosers revision.

Fotoet paa side 2 er et vaesentligt nyt grundlag: LSI-fronten uden G-felt ses faktisk, og den overordnede raekkefoelge er den samme som i prototypen. Den tidligere rapport var for restriktiv, naar den alene henviste til LSIG-tegningen som grund til at LSI-frontens overordnede disposition ikke kunne kontrolleres. Fotoet har imidlertid ikke et laesbart IEC 100 A-varenumre eller tilstraekkelig dokumentation af alle kontaktstillingskombinationer.

## Kontaktvis sammenligning

ID'erne er interne og ikke ABB-kontaktnumre. Op/ned betegner den afbildede mekaniske skyder, ikke elektrisk ON/OFF. Fotoets raekkefoelge laeses fra venstre mod hoejre; stillingerne er primaert kontrolleret i ABB-manualens stoerre eksempler. Raekkefoelge paa 160 A-foto er ikke i sig selv bevis for identisk 100 A-frontend.

| Nr. | ID og trykt felt | Foto og tidligere prototype/tabel | Dokumenteret stilling og begraensning |
|---|---|---|---|
| 1 | N1: ON/OFF | N foer L; stemmer | Fig. 8: ON op, OFF ned; eksempel ON. |
| 2 | N2: 100%/50% | Efter N1; stemmer | Fig. 8: 100% op, 50% ned; eksempel 50%. Faktisk valg er ikke lig fabriksstandard. |
| 3 | L1: 0,02 | Foerste L-vaegt; stemmer | Fig. 4 eksempel I1 0,80: ned. |
| 4 | L2: 0,04 | Efter L1; stemmer | Fig. 4 eksempel I1 0,80: ned. |
| 5 | L3: 0,08 | Efter L2; stemmer | Fig. 4 eksempel I1 0,80: op. |
| 6 | L4: 0,16 | Efter L3; stemmer | Fig. 4 eksempel I1 0,80: ned. |
| 7 | L5: 0,32 | Efter L4; stemmer | Fig. 4 eksempel I1 0,80: op. |
| 8 | T1a: t1 venstre | Efter L5; stemmer | Fig. 4: 12 s ned/op; trykt kode viser ogsaa 3, 36, 60 s. |
| 9 | T1b: t1 hoejre | Efter T1a; stemmer | Fig. 4: 12 s ned/op; begge tidskontakter ses. |
| 10 | S1: 1 | Foerste S-vaegt; stemmer | Fig. 5 eksempel I2 3: op. |
| 11 | S2: 1,5 | Efter S1; stemmer | Fig. 5 eksempel I2 3: ned. |
| 12 | S3: 2 | Efter S2; stemmer | Fig. 5 eksempel I2 3: op. |
| 13 | S4: 5,5 | Efter S3; stemmer | Fig. 5 eksempel I2 3: ned. |
| 14 | T2a: t2 venstre | Efter S4; stemmer | Fig. 5: 0,1 s ned/op; trykt kode viser ogsaa 0,05, 0,2, 0,4 s. |
| 15 | T2b: t2 hoejre | Efter T2a; stemmer | Fig. 5: 0,1 s ned/op; begge tidskontakter ses. |
| 16 | C1: S-kurve | Efter tidskontakterne, foer I; stemmer | Fig. 5 viser I²t ON op i 0,1 s-eksemplet. OFF-retning og alle samspil er ikke uafhaengigt verificeret. |
| 17 | I1: 1 (I3-bank) | Foerste I-vaegt; stemmer | Fig. 6 eksempel I3 7: ned. ID'et maa ikke forveksles med beskyttelsesfunktionen I1. |
| 18 | I2: 1,5 (I3-bank) | Efter forrige; stemmer | Fig. 6 eksempel I3 7: op. ID'et er ikke beskyttelsesfunktionen I2. |
| 19 | I3: 2 (I3-bank) | Efter forrige; stemmer | Fig. 6 eksempel I3 7: ned. |
| 20 | I4: 5,5 (I3-bank) | Sidste I-vaegt; stemmer | Fig. 6 eksempel I3 7: op. ID'et er ikke jordfejlsfunktionen I4. |

Tidskoder i tidligere tabel er afbildet i manualens fig. 4-5: henholdsvis ned/ned, ned/op, op/ned, op/op for t1 3/12/36/60 s og t2 0,05/0,1/0,2/0,4 s. De enkelte par er trykte kodeillustrationer; figurernes eksplicitte eksempler er 12 s og 0,1 s. Ingen aflaesning af de faktiske skyderstillinger i det lavt oploste 160 A-foto bruges som anvisning.

## Uoverensstemmelser og huller

1. Tidligere rapports antagelse om, at et fysisk LSI-panel manglede blandt kilderne, er ikke laengere holdbar: ABBs 2024-billede viser det. Kildens In 160 A samt manglende IEC-produktnummer begraenser stadig overfoerslen til den specifikke 100 A 4P-enhed.
2. Tidligere kontakttabels generelle kolonner 'bidrag op / intet bidrag ned' for alle alternative L/S/I-vaegte er ikke selvstaendigt verificeret for samtlige kontaktkombinationer blot ved figurernes tre eksempler. Trykte vaegte, sumformler og et eksempel er ikke i sig selv uafhaengige fotos af alle alternative stillinger. Brug derfor kun de konkrete eksempelpositioner ovenfor som direkte aflæste.
3. I²t ON op er vist i fig. 5's 0,1 s-eksempel. Et utvetydigt separat OFF-eksempel og sammenhaengen med de alternative t2-koder mangler her; prototypens C1-position er ikke godkendt for praktisk brug.
4. I2 OFF- og I3 OFF-bankkoder, neutralens anden kontakt ved N OFF samt installeret 100 A-enheds aktuelle neutralvalg er ikke verificeret. Ingen af disse maa bestemmes ud fra et gæt eller en fabriksstandard.
5. ABBs fig. 3 viser visuelt L = S, L = I eller S ≥ I som parameterinkonsistens. PDF-tekstlaget udtraekker fejlagtigt S > I; se rettelsen og originaludsnittet oeverst. Appens eksisterende spærring er ikke aendret af denne research.
6. Det viste 160 A-foto har korrekt LSI-disposition, men der er ikke fundet et entydigt originalfoto af 1SDA100135R1 eller 1SDA100018R1 med laesbare kontaktmaerkninger. ABBs generiske 400 px produktbillede er en anden relae-/ratingmaerkning, jf. ovenfor.

## Naeste dokumentationsskridt

Bed ABB om et maalsaettende frontfoto eller fronttegning for IEC 1SDA100135R1 (og bekraeftet monteret udloser i 1SDA100018R1), en komplet switch-/stillingsoversigt inkl. I²t ON/OFF samt bekraeftelse af alternative vaegte, OFF-banker og revisionsidentifikation. Alternativt kræves fra en konkret udløser: læsbart varenummer, serienummer/revision, 4P- og 100 A-mærkning samt skarpe fotos vinkelret på hele fronten og hver enkelt kontaktmærkning; derudover ABBs bekræftelse af mekanisk ON/OFF-retning og de kontaktkombinationer, som et enkelt foto ikke viser. Indtil da er en praktisk fysisk SVG-anvisning ikke frigivet. Der er ikke sendt nogen henvendelse til ABB.
