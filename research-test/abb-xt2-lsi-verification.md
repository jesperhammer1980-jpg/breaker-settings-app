# Kontrolpunkt: XT2 Ekip Dip LSI 4P

Status: KAN IKKE INTEGRERES. Ingen integration i appen eller ny TEST-version. Prototypen er IKKE EN INDSTILLINGSANVISNING.

## Snæver kontrol af ønsket eksempel

I den isolerede prototype skal brugeren selv vælge nyere fysisk neutralfront, 100 A, I1 0,8, I2 3, I3 7, t1, t2 0,1, I²t ON samt neutral ON/50 eller ON/100. Ingen kontaktpositioner vises ved ufuldstændige valg, OFF, andre faseværdier eller parameterinkonsistens. Hardwarevalget er alene en brugerbekræftelse og beviser ikke den installerede IEC-hardware. Prototypens frontend er ikke tilsluttet appens beregningsmotor, Kopiér eller P0-validering.

Konfiguration 1: I1 80 A, t1 12 s, I2 300 A, t2 0,1 s I²t ON, I3 700 A, neutral ON/100 %. Konfiguration 2: samme faseværdier og t2, men t1 36 s og neutral ON/50 %. Prototypepositionerne kan undersøges sammen med ABB's originale figurer i de lokalt genererede skærmbilleder; de er ikke en godkendt fysisk anvisning.

Det afgørende udestående er den præcise fysiske LSI-front: ABB's fælles figurer 3-6 og 8 er mærket LSI/LSIG, men den tegnede front viser et G-område. Derfor kan den samlede placering og fulde I²t-mekanik for netop den nye IEC XT2 LSI 4P ikke uafhængigt bekræftes alene ud fra denne illustration. De alternative tærskelkombinationers mekaniske retning er heller ikke uafhængigt verificeret for samtlige trin. Indtil ABB har dokumenteret disse punkter og den installerede revisions identifikation, må grafikken ikke integreres i TEST.

ABB's [redesignmeddelelse fra 2023, side 2-4](https://library.e.abb.com/public/dac71c16a09e49c183d6e28f29e1f642/DipTripUnitOfferRedesignXT2-XT4_2023.pdf) beskriver udskiftningen af Ekip LSI/LSIG med en ny Ekip Dip-platform og nye varenumre. [Harmoniseringsmeddelelsen fra 2024](https://library.e.abb.com/public/3827475f8b1649dd9de3d5c0c08d0525/XT2-XT4%20Ekip%20Dip%20Trip%20Announcement.pdf) supplerer om forskelle i neutralindstillingen. Ingen af dem identificerer i sig selv det faktisk installerede relæ ud fra appens generiske valg.

## IEC-identifikation

ABB's katalog identificerer `1SDA100018R1` som samlet XT2N 160 Ekip Dip LSI In=100 A 4P F F, og `1SDA100135R1` som separat XT2 4P Ekip Dip LSI-udloser ved 100 A. Den aeldre IEC-katalogbetegnelse for samlet XT2N LSI 4P 100 A er `1SDA067105R1`; ABBs nyere eCatalog bruger dog delvist opdaterede betegnelser for samme nummer. Identiteten af den installerede udloser og dens front/revision kan derfor ikke fastlaegges alene fra en generisk tekstbetegnelse. Kilder og praecise links: [kontakttabel](abb-xt2-lsi-contact-audit.md).

Figur 4, 5 og 6 i ABB 1SDH000721R0510 Rev. B viser individuelle eksempelbilleder for henholdsvis I1 = 0,8 x In, I2 = 3 x In og I3 = 7 x In. I hvert eksempel er de viste aktive additive bidrag placeret overst og de ovrige nederst. Den interne prototype sammensatter disse tre eksempler; den er ikke et billede af en faktisk konfigureret breaker og viser ikke ukendte tids-/kurvekontakter.

Figur 8 viser N1 ON overst, OFF nederst; N2 100% overst, 50% nederst; eksemplet er ON/50%. ABB angiver standard ON/100% og fast 100% under In 100 A. Prototypekraevet er et eksplicit neutralvalg, ikke et skjult fabriksvalg. Ved OFF vises ingen positioner.

Forstorrede originale fig. 4 og 5 viser fire to-kontaktkoder for hver tid. Kodetabellen er aflaest i [kontakttabellen](abb-xt2-lsi-contact-audit.md), og de dokumenterede tidsvalg kan undersoges i prototypen. Fig. 5 viser I²t ON oppe ved 0,1 s-eksemplet; I²t OFF som fysisk kontaktposition er endnu ikke fundet eksplicit beskrevet. OFF er dokumenteret som funktionsvalg for I2/I3, men en eksplicit figur for hele OFF-bankens kontakter er ikke fundet.

Mangler for fuld integration: identifikation af faktisk installeret IEC-relae og revision; brugerens neutrale indstilling i appen; bekraeftelse af I²t OFF-retning og deaktiverede I2/I3-bankes mekaniske positioner; afhaengigheder ved S OFF; neutralens anden kontakt ved N OFF og ved In < 100 A; uafhaengig kontrol af hele LSI-fronten. Prototypen bevarer derfor tydelig advarsel, og output kan aldrig blive en faerdig anvisning. Sporgsmal til ABB Technical Support er listet i kontakttabellen. Ingen henvendelse er sendt.

Visuel kontrol: desktop viser hele den sammenhaengende stribe. Pa 390 px kan selve panelomraadet panoreres vandret med en laesbar fast minimumsbredde, uden at siden skaber generel vandret overflow. Kontrolscreenshots af to valgte t1- og neutralkonfigurationer samt ABB-original ved siden af prototypen er genereret lokalt. De er ikke komplette verificerede relaeindstillinger.

ABB's harmoniseringsmeddelelse fra 2024 beskriver aeldre XT2/XT4 LSI/LSIG, som anvender Ekip T&P/Connect til neutralen, og nyere Ekip Dip med fysisk neutral-DIP. Det er en vaesentlig afhaengighed; appens frame, relae, In og poltal er ikke nok til at verificere den faktiske hardware.

Originalen er ikke kopieret ind i repositoryet. [ABB original, fig. 3-8](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf). Se ogsa [kontakttabellen](abb-xt2-lsi-contact-audit.md). Figurnumrene refererer til producentens trykte figurer, ikke PDF-sidetal.
