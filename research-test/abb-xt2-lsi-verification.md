# Kontrolpunkt: XT2 Ekip Dip LSI 4P

Status: IKKE GODKENDT SOM INDSTILLINGSANVISNING. Ingen integration i appen eller ny TEST-version.

Figur 4, 5 og 6 i ABB 1SDH000721R0510 Rev. B viser individuelle eksempelbilleder for henholdsvis I1 = 0,8 x In, I2 = 3 x In og I3 = 7 x In. I hvert eksempel er de viste aktive additive bidrag placeret overst og de ovrige nederst. Den interne prototype sammensatter disse tre eksempler; den er ikke et billede af en faktisk konfigureret breaker og viser ikke ukendte tids-/kurvekontakter.

Figur 8 viser N1 ON overst, OFF nederst; N2 100% overst, 50% nederst; eksemplet er ON/50%. ABB angiver standard ON/100% og fast 100% under In 100 A. Prototypekraevet er et eksplicit neutralvalg, ikke et skjult fabriksvalg. Ved OFF er 50/100-kontaktens faktiske stilling ikke kendt og vises uden markor.

Mangler for fuld integration: entydig IEC-variant og revision i appdata; brugerens neutrale indstilling; verificeret fuld t1- og t2-kombinationskode; I²t-vaelgerens ON/OFF-retning; OFF-positioner og deres kombinationsregler; fuld uafhaengig kontrol af alle tilladte indstillingskombinationer og fysisk LSI-front uden LSIG-G-sektion. Prototypen bevarer derfor tydelig advarsel, og output kan aldrig blive en faerdig anvisning.

Visuel kontrol: desktop viser hele den sammenhaengende stribe. Pa 390 px mobilbredde er der ingen vandret overflow, men kontaktmaerkningerne er for sma til en praktisk anvisning. Prototypen skal redesignes og kontrolleres pa mobil inden integration. Kontrolscreenshots af ON/50%, ON/100% samt ABB-original ved siden af prototypen er genereret lokalt; de to konfigurationer demonstrerer kun neutralvaelgeren, ikke en komplet verificeret relaeindstilling.

ABB's harmoniseringsmeddelelse fra 2024 beskriver aeldre XT2/XT4 LSI/LSIG, som anvender Ekip T&P/Connect til neutralen, og nyere Ekip Dip med fysisk neutral-DIP. Det er en vaesentlig afhaengighed; appens frame, relae, In og poltal er ikke nok til at verificere den faktiske hardware.

Originalen er ikke kopieret ind i repositoryet. [ABB original, fig. 3-8](https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf). Se ogsa [kontakttabellen](abb-xt2-lsi-contact-audit.md). Figurnumrene refererer til producentens trykte figurer, ikke PDF-sidetal.
