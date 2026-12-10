# Utveckla Bostadslabbet

## Produkt och plattform

- Omvandla bostadsritningar till interaktiva 3D-modeller som går att utforska och möblera. Ritningar tolkas till modell-JSON. Dagens app körs statiskt i webbläsaren.
- Utveckla för iPhone i första hand. Kontrollera appen både i Safari och när den öppnas som PWA från hemskärmen.
- Stöd planritning, roterbar 3D-vy och förstapersonsperspektivet Gå runt. Vyerna delar samma modell. v0.7 använder WebGL med kantutjämning om möjligt och Canvas med djupbuffert som reserv; 2D-planen använder Canvas. Bevara grafikvalet i bostadslabbet-graphics-v1.
- Behåll de styrningsriktningar användaren har testat och godkänt som standard. Från v0.5 kan användaren invertera varje svepaxel och ändra känslighet separat i 3D och Gå runt; bevara inställningarna i bostadslabbet-camera-v1. Knapparnas riktningar påverkas inte. Bevara horisontella svep och rotationsknappar separat i 3D-vyn och Gå runt. I Gå runt betyder svep nedåt att blicken går uppåt, och svep uppåt att blicken går nedåt. Centrera återställer blicken.
- Sikta på en stilren arkitektonisk 3D-miniatyr med igenkännbara möbler, rundade former, naturliga material och mjuka skuggor. Håll uttrycket stiliserat och undvik fotorealism.

## Kompatibilitet och modeller

- Bevara den lokala lagringen, användarens sparade bostäder och befintliga importer vid uppdateringar. Behåll appens adress, manifestets identitet och v2-nycklarna för bostadsbiblioteket och vald bostad. Bevara även feedens lokala historik och inställning för automatisk hämtning.
- Följ modellkontraktet i `README.md` och `model-example.json`. Måtten anges i meter. Möbelns koordinater anger dess mittpunkt och måtten anges före rotation. Väggarnas avbrott kan representera dörröppningar. Bevara stödet för äldre modeller med rektangulär golvyta när `floors` saknas.
- `published-models.json` är en publik, skrivskyddad feed med formatversion 1 och modeller i schema 2. Ge nya poster stabila, unika id:n och börja med revision 1. Höj revisionen när en redan publicerad post ändras. Appen behandlar varje id och revision en gång per lokal installation och sparar ändrade publicerade modeller som separata alternativ. Manuell hämtning stöds och automatisk hämtning vid öppning eller återgång är av som standard. Använd fiktiva eller uttryckligen offentliga modeller i feeden.

## Arbetssätt

- Utveckla stegvis och håll ändringarna avgränsade. Kontrollera mått, möblering och passager när en modell ändras. Testa berörda vyer och styrning på iPhone när appbeteendet ändras, och kontrollera att tidigare sparade bostäder finns kvar.
- Kommunicera på svenska och skriv pedagogiskt och samtalsinriktat. Förklara gärna designbeslut och föreslå förbättringar när de är relevanta.

- För koduppdateringar: använd avgränsad branch, validera ändringarna och publicera appkod och cacheversion tillsammans. Ändra inte feeden i orelaterade koduppdateringar.

- Möbler i v0.6: bibehåll angivna fotavtryck, rotation och lagringsformat. För skrivbord, stolar och bokhyllor betyder rotation 0 att framsidan vetter åt +z. Ändra inte gamla möbleringars lagrade rotation automatiskt. v0.7 inför WebGL, enkla kontaktskuggor och tak; fysisk ljussättning är fortfarande framtida.

- v0.7: bevara nypzoom i 3D (max 4×), tak i Gå runt och befintliga kamerariktningar. Framtida fönsterutsikt kan börja med generisk himmel, grönska och hus, tydligt illustrativ snarare än verklig utsikt. Prioritera kantutjämning och mobilprestanda.

- v0.8: bevara separat sidledsrörelse i Gå runt och nya planritningssymboler. Stolsben och fästen får inte sticka genom sittytor. Ändra inte kamerans närplan för att lösa ett geometrifel. Riktig riktad ljussättning återstår.
- Användaren vill att v1.0 ska vara en stabil, färdig första produktversion, inte en beta med nytt versionsnummer. Planera fler v0.x-milstolpar vid behov. Verifiera iPhone, lokal lagring, modellkompatibilitet, synk, prestanda, backup och grundfunktioner innan stabil release.

- v0.9: bevara personliga möbelmallar i bostadslabbet-personal-furniture-v1, separata från placerade instanser. Använd komponentbaserade 3D-kollisionsvarningar för detaljerade möbeltyper; planöverlappning är inte i sig en fysisk kollision. Övriga typer är approximativa. Behåll lokal integritet och planera export/backup även för mallar. WebGL är förstahandsval, Canvas reserv.

- v0.10: bevara fri 3D-rotationspunkt, tvåfingerspanorering tillsammans med nypzoom, enfingersrotation och fokusering av vald möbel. Centrera återställer hela bostaden. Riktat illustrativt ljus och komponentbaserade golvskuggor ersätter ringar; bevara stencil-/maskunion och cache. Ljusriktning sparas lokalt i bostadslabbet-light-v1. Golvskuggor är inte full fysisk ljussimulering; skuggning av väggar, andra möbler och ljusblockering återstår.

- v0.11: valfri möbel-lift (underkant i meter, default 0) ska påverka rendering, komponentkollision, skuggor och fokus konsekvent. Bevara gamla modeller utan nya fält. Dörrar anges separat i befintliga väggöppningar med gångjärn först, open och swing; ändra inte väggar automatiskt. Mätläge får inte flytta möbler. Nästa föreslagna milstolpe v0.12: stöd för specifika produktmodeller i biblioteket, med Herman Miller Embody som första mål. Behåll stiliserad form och verifiera mått/markera uppskattningar; använd inte obehörigt kopierade 3D-tillgångar.

- v0.12: bevara stabila product-* typ-ID:n i PRODUCT_MODELS, bostäder och personliga mallar. productParts återanvänds av renderare och kollisionskontroll; behåll höjdplacering, rotation och skuggor. Produktreferenser är källor för proportioner, inte licens för att kopiera CAD. Original stiliserade modeller; märk antagna utföranden och dimensioner. Produktstudio v0.12 är ett fiktivt exempel. Lägg inte till privata uppgifter i publik feed. Nya modelltyper ska testas både geometriskt och i mobilvyer.

- v0.12.1: Embody ska vara symmetrisk vänster/höger. Skapa motsvarande ryggdelar och armstöd genom matematisk spegling, håll grå ryggstöd innanför klädselns kontur och förankra armstöd i underredet. Skärmfästen får inte sticka genom panelens framsida. Produktfront är +z, inklusive BILLY; i teststudion r=270. Bevara lokala möbelplaceringar, publicera nya revisioner som alternativ. Korrigeringsversioner kan numreras v0.x.y; v0.13 är fortfarande omgivning/utsikt.

- v0.12.2: externa statiska GLB-modeller via assetId, IndexedDB bostadslabbet-assets-v1 och separat published-assets.json. Behåll möbeltyp och reservgeometri för kollision, skuggor, planvy och Canvas. Referenser i bostäder/mallar får inte raderas när en tillgång saknas. Publicerade glb-public-* ID:n ska vara oföränderliga; ny geometri får ny revision/ID. Endast licensverifierade modeller i publik katalog. Privat import stannar på enheten. Bevara strikta fil-/triangelgränser och märk GLB-stödet beta tills verkliga mobiltester är utförda. Säkerhetskopiering behöver inkludera meshdata separat; v0.13 är utsikt/omgivning.

- v0.13: Three.js r170 WebGL 2 är ny beta-renderare via three-renderer.js. Behåll tidigare WebGL/Canvas, planritning, kollisionsgeometri, kamerastyrning och lagringsnycklar. GPU-scen cachelagras på modell/cutaway-signatur. Inga privata GLB-filer i repo. 3D-verktyg innehåller lokal optimerare och import; same-origin/source-validerad överföring till appen, 2k/5k/10k/20k mål. Max 20k per modell, 120k externa i Three-scenen, 40k äldre WebGL. FPS är uppskattad renderfrekvens under rörelse, CPU-tid är inte GPU-tid. Referens iPhone 16 Plus. v0.14 omgivning, v0.15 bostadshantering, v0.16 backup/stabilitet.

- v0.13.1: målet från början är en verklighetstrogen och skalriktig visualisering av hur det kan kännas att bo i bostaden; inte bara kontroll av möbelmått. Mobiltest v0.13 visade förbättring med Three.js. Kamerans touchhantering är gemensam för motorerna; behåll direkta Touch Events i orbit/walk, separata Pointer Events för mus/penna/plan, ingen dubblerad input och oförändrade kameraformler. Testa små svep på fysisk iPhone innan problemet betraktas som löst.

- v0.13.2: v0.13.1 löste inte små svep enligt användaren. Mät mottagna touchhändelser och kötid innan fler ändringar. Valbar jämförelse av Touch/Pointer Events och direkt första Three.js-bild. Diagnostik är lokal och av som standard. Påstå inte att touchlatens är löst utan fysisk testning.

- v0.14: Utsikt är illustrativ (green/courtyard/urban/off), inte adressbaserad eller verklig. Optional model.environment {preset,height,orbit} med höjd 0–30 m. Gå runt visar miljö som standard, 3D-översikt opt-in och bortre sidor. Three.js använder environment.js, separata instansierade meshgrupper, ingen påverkan på kollision eller bostadsmått. Fönster följer väggens intervall; antagen höjd .85–2.1 m, karmar, öppna yttre rutor i aktiv Three-miljö. Reservmotorer behåller blå rutor. Bevara kamera och touchdiagnostik, små svep är parkerat problem. v0.15 bostadshantering, v0.16 backup/stabilitet.

- v0.14.1: markband i omgivningen får inte överlappa mellan sidorna. Mark/markeringar separata från sidornas objekt så att gatan inte försvinner vid kamerabyte. Publicerad Utsiktsstudio är separat fiktiv testmodell med fria fönster. Bevara tidigare feedposter och lokala modeller.

- v0.15: Enkelt som standard, Avancerat opt-in via sparad UI-nivå (bostadslabbet-ui-v1). Presentation, inte separata bostäder eller återställning av användarens inställningar. Håll kamera/grafik/felsökning längst ned i tekniska inställningar; avancerade diagnostiköverlägg endast i avancerat läge. Bevara ordinarie möblering, mätning, bostadsimport och utsikt i enkelt läge. Namnbyte behåller bostadsidentitet. v0.16 backup/stabilitet.

- v0.16: lokal versionsmärkt backup JSON i båda lägen. Inkludera faktiska importerade meshbuffertar och ID, sparade bostäder/mallar/preferenser, inte original-GLB/texturer. Validera före skrivning och förhandsgranska; additiv restore, inga raderingar, konflikter kopieras (olika mesh med samma ID stoppar). Bevara avsiktligt separata alternativ. Best-effort rollback över IndexedDB och localStorage, inte crash-atomic eller flerflikssäkert. Storage API skydd är frivilligt och inte garanti. 35 simulerade tester; verkligt iPhone-/IndexedDB-/filtest återstår. Ingen privat backup i repo. Nästa RC: regression och grafisk finslipning, inte v1.0 förrän stabil.

- v0.17: Bodalsvägen 2A 21774045 separat publicerad interiörmodell från tidigare plan, annonsbeskrivning verifierad men bilder ej åtkomliga. Markera antaganden; ingen fotoexakt eller adressbaserad utsikt. Kök/badrumskomponenter, kakelfogar och dörrdetaljer. Privata GLB kopplas lokalt. Behåll tidigare modeller. v0.18 hemdetaljer, v0.19 omgivning.

- v0.17.1: Annonsbilder används för faktisk appgeometri/material, aldrig som marknadsföringsmockup. Separat fotoreferensmodell, uppskattade mått, ingen privat GLB eller annonsbild i repo. Fortsätt v0.18/v0.19 enligt plan.

- v0.17.2: ugnsfront utan överlappande generisk lucka, BILLY flyttad i ny separat publicerad modell. v0.18: användarens uttryckliga krav är omsorgsfull visuell kvalitet, inte lätt rundade lådor. Bedöm faktiskt renderade möbler när möjligt; föreslå lämpliga externa modeller där egen geometri inte räcker. Bevara prestanda, tidigare modeller och privat data. v0.19 omgivning.

- v0.18: originalprocedurmodul home-detail.js och Three-materialbatchning (lokala trä-/tygtexturer, UV, smooth normals). 22 detaljtyper, 13 nya katalogobjekt, Bodalsvägen 48 objekt + separat studio. Faktiska CPU-provrenderingar användes för att iterera form; inte appskärmbilder. Ingen privat GLB eller annonsbild i repo. Kök/badrum verkliga urtag, garderob, matgrupp, säng, soffa, inredningsdetaljer. Kökets bänkmått justerade 10 cm; inga uppskattade möbelkollisioner. Vävda/organiska modeller är fortfarande stiliserade; externa växter/textilier kan ge högre kvalitet, kontrollera licens och textur-/alfabehov. Behåll enkel/avancerad UI, lokala data, GLB-prioritet och gamla feedposter. Ny FPS-text beskriver renderingsanrop, inte max FPS. v0.19 faktisk omgivning; verkligt iPhone-test kvar före RC.

- v0.18.1: Three.js cutaway-väggar är separata förbyggda meshgrupper med synlighetsbyte; ingen scenombyggnad vid rotation. Bevara reservmotorer, skuggcache och lokala data. Tapetmaterial använder metriska UV och liten lokal procedurtextur. Ny separat Bodalsvägen-modell med högerhänt mus och vas med kvistar. Fysiskt iPhone-test kvar; v0.19 omgivning.

- v0.19: användaren har godkänt v0.18.1 på iPhone utan upplevt lagg. Omgivningen byggs vidare som tre generella, illustrativa miljöer; kart-/adressbaserad rekonstruktion skjuts upp till inför/efter v1.0. Separat deterministisk layout och instansierade meshgrupper, lokala procedurtexturer, kontaktsskuggor och himmel. Ingen kontinuerlig rendering, inga externa data, inga ändrade modellfält eller lokala nycklar. Bevara v0.18.1:s väggcache. Fysisk visuell kontroll och prestanda före RC.

- v0.19 kvalitetssäkring: CPU-provrenderingar av faktisk geometri ledde till andra visuell pass (organiska träd, fasader, mark, planteringar). Three.js r170-CPU- och simulerade integrationstester godkända; fysisk iPhone-testning kvar. Nästa steg: användarens godkännande av utsikt, därefter v1.0 RC (eller mindre fixversion om det behövs). Verkliga kartdata inte ett krav för v1.0 om användaren godkänner generella miljöer.
