# BreakerSettings: versionsstyring

- Versionsnummeret haeves kun, naar en ny LIVE-version er godkendt og udgives.
- Under udvikling bruger TEST seneste LIVE-versionsnummer med tilfoejelsen TEST. Opfind ikke et selvstaendigt TEST-versionsnummer.
- Alle udviklingsaendringer og fejlrettelser fortsaetter i samme TEST-version indtil LIVE-godkendelse.
- Opret ikke en ZIP for hver TEST-aendring. En LIVE-pakke oprettes i forbindelse med godkendt LIVE-udgivelse, hvis det er paakraevet.
- Tilfoej ikke udviklingsposter til den officielle versionshistorik. Bevar alle eksisterende historikposter.
- Registrer udviklingsaendringer, kildegrundlag, begraensninger og testresultater i den separate `UDVIKLINGSLOG-TEST.md`.
- Ved godkendt LIVE-udgivelse haev versionsnummeret, og tilfoej én samlet historikpost for aendringerne siden seneste LIVE-version.
- Bevar eksisterende TEST-aendringer, naar versionsstyringen aendres.
- LIVE-filer eller deployment maa ikke aendres uden udtrykkelig godkendelse.
- Cache-busting for TEST kan anvende LIVE-versionsnummeret og et separat indholdsafhaengigt build-id; build-id er ikke et nyt versionsnummer.

## Offentlig TEST

- Behold én fast offentlig TEST-adresse paa Vercel; opret ikke alternative offentlige TEST-adresser som permanent loesning.
- Offentliggoer alle TEST-rettelser paa den faste adresse inden aflevering, og verificer selve den offentlige side og de berorte funktioner. Lokale tests alene er ikke tilstraekkelige.
- Soerg for automatisk cache-invalidering af TEST-assets ved hver opdatering, uden at haeve versionsnummeret.
- Kontroller ved offentliggoerelse, at statistik-API'et fortsat fungerer med sin permanente lagring, uden at forurene produktionsdata med testdata.
- LIVE-filer, LIVE-funktioner og LIVE-deployment maa ikke aendres uden udtrykkelig godkendelse. Hvis den faste TEST-adresse ikke kan opdateres uden at paavirke LIVE-deploymenten, stop og forklar blokeringen frem for at omgaa den.
- Registrer status og begraensninger i udviklingsloggen; paastaa ikke offentlig verifikation, hvis den ikke er gennemfoert.

## Fysisk indstillingsgrafik

- Offentliggoer aldrig grafik med fysiske kontakt-, omskifter- eller drejeknapstillinger uden dokumenteret producentverifikation for den konkrete relaevariant, revision og de viste stillinger.
- Dokumenter kontaktplacering, raekkefoelge, maerkning, mekanisk retning og relevante OFF- og tidspositioner mod producentens originale diagram. Additive vaerdier eller en anden variant er ikke selvstaendigt bevis for mekaniske stillinger.
- Hvis en noedvendig detalje ikke er verificeret, skjul den fysiske grafik og henvis til producentens relevante vejledning. Beregningsresultater maa ikke fremstilles som fysiske kontaktstillinger.
