# Bostadslabbet v0.12.2

Mobilanpassad statisk webbapp, utan externa bibliotek eller konto. Första riktiga modellen: Bodalsvägen 2A (uppskattad utifrån användarens ritning). Ingen automatisk OCR eller server-AI; ChatGPT tolkar ritning och skapar JSON i chatt. Inga personliga uppgifter behöver publiceras.

## Publicera
1. Skapa ett publikt GitHub-repository `bostadslabbet` (gratis).
2. Ladda upp innehållet i denna zip direkt i repository-roten (inte zipfilen och inte en extra mapp).
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. Öppna den publicerade adressen från Pages i Safari. Dela → Lägg till på hemskärmen → Öppna som webbapp. Vid uppdatering kan webbläsaren behöva laddas om.

GitHub Pages är publik. Modell-exemplet innehåller bara en schematisk bostad; personliga modeller bör sparas lokalt eller exporteras som privata JSON-filer. Ingen synkronisering mellan Safari och hemskärmsappen är garanterad. JSON kan importeras manuellt i båda. Appen lagrar aktuella modeller per id i localStorage, inte molnet. Spara som nytt alternativ ger nytt id. Exportera viktiga modeller för backup. Länkar med `#model=` innehåller URL-kodad JSON; de ändrar inte repositoryt. Publicera aldrig API-nycklar.

## Modellkontrakt (v2)
Se `model-example.json`. Meter, x åt höger och z nedåt i planritningen; y vertikalt i 3D. width/depth är omslutande mått, inte BOA. floors: lista över rektanglar x,z,w,d,color; väggar x1,z1,x2,z2,exterior; windows samma koordinater som väggar. furniture: name,type,x,z,w,d,h,color,r (0/90/180/270),fixed (fast inredning). x,z är objektets mitt, w,d är måtten före rotation. walkStart: x,z,angle (0 riktning +z). Modellens id ska vara unikt för varje möbleringsalternativ. notes anger källans mått och uppskattningar. Typ: desk, bed, shelf, table, chair, sofa, sink, stove, fridge, wardrobe, shower, wc, basin, cabinet. Håll modellfiler små. Befintliga v1-modeller utan floors visas rektangulärt. Ingen exakt byggteknisk mätning. Möblera med 200×80 cm skrivbord först, BILLY 80×28×106 cm; säng 140×200 och matbord 120×80 är tills vidare antagna. Grafik: stiliserad arkitekturmodell, ej fotorealism. Bostadsbevakningsintegration senare.

## Test och begränsningar
3D är en enkel canvas/perspektivmotor med approximativ djupsortering, inte WebGL. Kollisionskontroll är förenklad; kontrollera passager och mått. Dörrar är modellerade som öppningar; faktisk dörrtyp behöver verifieras. Länkar och PWA måste testas på iPhone efter publicering. Offline är en grundläggande cache efter första besöket.

## Ändringar i v0.3
- Importera från urklipp via en knapp ovanför 3D-vyn. Om webbläsaren kräver manuell inklistring visas en textruta.
- Om modellens id redan finns skapas en ny kopia istället för att ersätta en sparad bostad. Modellkontrakt och localStorage-nycklar (v2) är oförändrade.
- Omvänd 3D-orbit (horisontellt svep, vänster/höger-knappar). Gå-runt och planritning oförändrade.
- Service worker uppdaterar cache till v03. Manifest, ikoner och appadress oförändrade.
- Uppdatering från v0.2: ersätt index.html, sw.js och README.md i repository-roten; behåll övriga filer. Exportera viktiga modeller för backup innan uppdatering.
- Ingen molnsynkronisering eller ny grafik i denna version.

## Ändringar i v0.3.1
- Identiska importer öppnar redan sparad bostad. Jämförelse normaliserar JSON-nyckelordning och ignorerar lagrings-id och automatiska gamla importkopiasuffix. Namngivna alternativ med annat namn eller ändrat innehåll behålls separat. Ingen automatisk rensning av gamla dubbletter.
- Ta bort vald bostad efter bekräftelse. Om biblioteket blir tomt visas Bodalsvägen som osparat exempel; ny import, återställning eller redigering kan spara en modell igen. Listan visar sparade modeller, inte osparade exempel.
- Vänder endast 3D-rotationsknapparna och horisontella svep i gå-runt. Övriga kontroller och grafik oförändrade.
- Lagringsnycklar och modellformat v2 oförändrade. Ersätt index.html, sw.js och README.md; exportera viktiga modeller först.

## Ändringar i v0.4
- Vertikal blickstyrning i gå-runt-läge. Dra nedåt för att titta uppåt och uppåt för att titta nedåt; samma greppprincip som tidigare horisontella svep. Centrera återställer blicken. Ingen takmodell ännu.
- Publik, skrivskyddad modellfeed i `published-models.json` i repository-roten. Hämta manuellt eller aktivera automatisk hämtning vid öppning/återgång till appen (av som standard). Ingen bakgrundssynk.
- Format: `{"version":1,"entries":[{"id":"stabilt-feed-id","revision":1,"model":{...modell v2...}}]}`. Lägg till nya poster eller höj revisionen vid ändrat innehåll. Varje id/revision behandlas en gång per lokal installation. Ändringar publiceras som separata alternativ, aldrig som överskrivning. Borttagna, redan hanterade revisioner återimporteras inte.
- Publicerade filer är synliga för alla; publicera endast avsedda exempel/offentliga data. Inga privata möbleringar eller API-nycklar. Lokala ändringar laddas aldrig upp. Ingen tvåvägssynk eller privat molnbackup.
- För kodändringar: GitHub-skrivåtkomst har verifierats från ChatGPT i en auktoriserad session. Codex är ett alternativ. Använd en separat branch och validera ändringar innan merge till main; skriv inte över användarens data. Behåll lokal lagring v2, appadress, manifest, ikoner och modellformat.
- Uppdatering: ladda upp index.html, sw.js, README.md och published-models.json till roten. Behåll övriga filer. Cache v04.

## Ändringar i v0.5
- Mobilgränssnitt med bostadsväljare, visningslägen och kameraknappar direkt kring modellen. Import, synk och bostadshantering samlade under Bostadsbibliotek.
- Stor vy fyller appfönstret; stäng med knappen eller Escape. Vanliga vyer och möbelfunktioner behålls.
- Separat horisontell/vertikal inversion och svepkänslighet (50–200 %) för 3D och Gå runt. Standard är exakt v0.4; rotationsknapparnas riktning är oförändrad. Inställningar lagras i `bostadslabbet-camera-v1` och kan återställas separat. Zoomknappar döljs i Gå runt eftersom de inte påverkade kameran där.
- Modellformat, modellfeed, manifest och tidigare lagringsnycklar oförändrade. Cache v05. Ingen ny grafikmotor eller ändrade möbelmodeller.
- Testat i Chromium med mobilstorlek, simulerad lokal lagring, pekhändelser och feed. Test av faktisk iPhone/PWA och service worker efter publicering återstår.

## Ändringar i v0.6
- Stiliserade rundade möbler: säng med upphöjd madrass, täcke och kuddar; skrivbord med bildskärm och tillbehör; rundade bord, matstolar, kontorsstolar med armstöd och hjul, bokhyllor med böcker samt soffor med separata dynor.
- Skrivbordets framsida vid r=0 är +z, i linje med stolar och bokhyllor. Tidigare sparade skrivbord kan behöva roteras 180° för önskad visuell riktning. Inga lagrade modeller ändras.
- Befintlig Canvas-motor med en djupbuffert i begränsad upplösning (max 600 000 pixlar) för att undvika felaktig överlappning; tidigare polygonritning som reserv. Planritning, möbelmått, rotationer, kamera, synk och lagring oförändrade. Ingen Three.js eller extern grafikmotor ännu.
- Testat i Chromium med simulerad lokal lagring och fyra skärmstorlekar, samtliga vyer och rotationer, visuell kontroll av nya möbler samt bevarad sparad layout. iPhone-prestanda och riktig PWA-cacheuppdatering återstår.

## Ändringar i v0.7
- Ny WebGL-renderare med djupbuffert och multisample-kantutjämning när enheten stöder det. Inga externa bibliotek. Canvas-reserven har högre rasterupplösning och mjukare nedskalning. Valbart lokalt kompatibilitetsläge under Grafikinställningar; aktiv renderare visas där. Ny nyckel `bostadslabbet-graphics-v1`.
- Stiliserad golvvariation, riktade färgtoner och mjuka approximativa kontaktskuggor (inte fysisk realtidsljussättning). Tak i Gå runt; 3D-översikt fortsatt utan tak. Fönster fortfarande schematiska.
- Nypzoom med två fingrar i 3D. Zoomgräns höjd från 2,1 till 4 gånger standardnivån; plus/minus och mushjul stöds. Enfingersstyrning, planritning, gå-runt-kontroller, sparade modeller, kamerainställningar och publicerad feed bevaras.
- Chromium-test med tre mobilstorlekar, simulerad lokal lagring, pekhändelser, zoom, vybyte, möbelflytt och kompatibilitetsläge. WebGL-anrop/vertexbuffertar testade med mock, men verklig WebGL-kontext gick inte att starta i testmiljön. GPU-grafik, iPhone-prestanda och riktig PWA-cacheuppdatering återstår att verifiera. Cache v07.
- Framtida önskemål: generisk schematisk utsikt genom fönster (t.ex. himmel, grönska eller hus) innan eventuell bostadsspecifik utsikt. Märk illustrativ utsikt tydligt; den ska inte påstås vara den verkliga utsikten.

## Ändringar i v0.8
- Separata rörelseknappar för framåt, bakåt, vänster och höger i Gå runt; rotationsknappar behålls. Sidledsrörelser är relativa till blickriktningen men ändrar inte kameravinkel eller pitch. Samma befintliga kollisionskontroll används. Tangentbord: WASD för rörelse, tidigare piltangenter behålls.
- Korrigerad stolgeometri: matstolarnas ben slutar under sitsens ovansida, ryggstödens fästen flyttade från sittytan och kontorsstolens pelare avslutas under sitsen. Inga ändrade lagrade möbelmått, positioner eller kameraegenskaper.
- Ny planritningsgrafik med möbelsymboler, golvmaterial, måttlinjer, skalstock, tydligare fönster, läsbara etiketter och markering av vald möbel. Samma skala och koordinater används för rendering och dragning. Befintliga modeller och planredigering bevaras.
- Chromium-test i tre mobilstorlekar: sidledsrörelser vid flera kameravinklar, väggkollision, dragning och sparande i planvyn, stor vy och återläsning av kamera och modeller. Visuell kontroll i Canvas-reserven visar rena stolsitsar i testvyn. Verklig WebGL och iPhone återstår att verifiera. Cache v08.
- Avgränsning: ingen ändring av kamerans närplan; det rapporterade problemet var möbelgeometri, inte kameraclip. Kontaktskuggorna är fortfarande approximativa; riktig riktad ljussättning och skuggor planeras senare.

## Vägen till v1.0
Versionsnumren är milstolpar, inte deadlines. v0.x är beta. Före v1.0 bör personligt möbelbibliotek, robust bostads- och möbelhantering, mått- och passageverktyg, bättre ljus samt säkerhetskopiering/export och tillförlitliga uppdateringar vara på plats. Genomför regressionstest av alla vyer, import, synk, lagring och iPhone-prestanda; åtgärda blockerande fel innan stabil release. Generisk illustrativ utsikt och integration med bostadsbevakningen är önskvärda men kan prioriteras separat och ska inte hindra en stabil första release om användaren godkänner avgränsningen.

## Ändringar i v0.9
- Mina möbler: personliga återanvändbara mallar med namn, typ, bredd, djup, höjd och färg. Skapa, ändra, ta bort, lägg in i valfri bostad eller spara en befintlig flyttbar möbel som mall. Standardmöbler finns kvar. Mallar sparas lokalt i `bostadslabbet-personal-furniture-v1`; ändringar eller borttagning av mall påverkar inte redan placerade möbler. Ingen automatisk molnsynk eller privat backup ännu. Grundtyperna är stiliserade och inte exakta produktmodeller.
- Möbelredigeraren har även höjd och färg. Placeringar och befintliga schema v2-modeller bevaras.
- Möblernas kollisionsvarningar använder delvolymer från samma geometrifunktion som 3D-renderingen för skrivbord, bord, säng, stol, bokhylla och soffa. Testar höjdintervall och orienterade rektanglar med 5 mm tolerans. Övriga typer approximeras av hela möbelvolymen. Rundade hörn approximeras fortfarande av lådor; inte exakt mesh-kollision. Stolar kan gå in under en bordsskiva om benen, sitsen, ryggstödet och andra delar inte träffar bordet. Varningar är rådgivande. Kamera-/gångkollision och väggkontroll oförändrade. Fri höjdplacering av separata objekt ovanpå andra är ännu inte implementerad.
- JS-syntax kontrollerad, 10 automatiska geometrifall (bl.a. stol under bord, verklig kollision med bordsskiva och ben, låg/hög låda, rotation, symmetri, uppdatering av cache) godkända. Sex malltester med simulerad DOM och localStorage godkända. Ingen faktisk iPhone- eller visuell webbläsartest denna gång. Cache v09. WebGL är fortsatt förstahandsvalet; Canvas är CPU-reserv och kan vara långsammare.

## Ändringar i v0.10
- 3D-kameran har en flyttbar rotationspunkt. Ett finger roterar som tidigare, två fingrar panorerar och nyper för zoom, Panorera växlar till enfingerspanorering (Shift+drag på dator), Fokusera möbel centrerar och zoomar till vald möbel. Centrera återställer hela bostadsvyn. Ny bostad återställer fokus. Plan- och gångstyrning bevaras.
- Riktad diffus ljussättning med omgivningsljus, illustrativt dagsljus från modellens största fönster (eller standardriktning). Ljusriktning kan väljas i Grafikinställningar; sparas lokalt i bostadslabbet-light-v1. Inget påstående om verkliga väderstreck eller solförhållanden.
- Riktade golvskuggor beräknas genom projektion av möblernas komponentvolymer längs ljusvektorn. Två närliggande ljussamplingar ger en lätt mjukare kant; WebGL-stencil och Canvas-mask hindrar överdriven mörkläggning när delar överlappar. Skuggpolygoner cachelagras och klipps mot golvytorna. Ersätter koncentriska kontaktskuggor. Fortfarande approximativa boxvolymer, utan skuggor på väggar/andra möbler eller ljusblockering mellan rum; ingen full shadow-map eller global illumination.
- JS-syntax, 11 matematiska ljus-/kameratester samt 11 integrationstester med simulerad DOM, pekhändelser, lagring och Canvas-pixelbuffert godkända. Ingen verklig WebGL- eller visuell webbläsartest denna gång. iPhone, GPU-prestanda och riktig publicering/cache återstår. Cache v010. Modellformat, sparade bostäder, bibliotek och feed oförändrade.

## Ändringar i v0.11
- Mätverktyg i planritningen: två tryck ger ett avstånd i centimeter och en måttlinje. Mätningen ändrar inte möbelplacering och är inte permanent sparad. Måttens verkliga precision beror på underlaget.
- Dörrar i befintliga väggöppningar: valfria `doors` i schema v2, med x1,z1 (gångjärn), x2,z2, height, open och swing (+1/-1). Skapa med två tryck (5 cm avrundning), öppna/stäng, vänd och ta bort. Kontrollerar väggändar och fri öppning, tar inte bort väggar. 2D-symbol och 3D-dörrblad; gångkontrollen tar hänsyn till bladets position. Ingen animering eller kontroll av hela dörrens svepyta ännu. Äldre bostäder får inte automatiskt antagna dörrar.
- Valfri `lift` på placerad möbel anger underkantens höjd över golv i meter (default 0, utelämnas vid noll). Samma höjd används i 3D, delkollisioner, skuggor och möbelfokus. Planvyn ritar högre placerade objekt sist. Enkelt föremål finns som malltyp. Fri höjdplacering, ingen gravitation eller automatisk fästning. Varnar över takhöjd; tidigare generiska kollisionsapproximationer kvarstår.
- 10 matematiska tester och 16 integreringstester med simulerad DOM, pekhändelser, lagring och Canvas-pixelbuffert godkända. Inte visuellt testad i webbläsare eller verklig WebGL/iPhone. Cache v011; feeden och tidigare lagringsnycklar oförändrade.
- Nästa föreslagna milstolpe: v0.12 specifika produktmodeller (Embody som första mål, sedan exempelvis ultrawide-skärm och BILLY). Skapa tydligt stiliserade modeller med kontrollerade mått, återanvändbara via möbelbiblioteket, utan att förväxla dem med tillverkarens exakta CAD. Om produktens mått eller utförande är okända, märk uppskattningar. Utsikt, bostadshantering och stabilisering flyttas en milstolpe fram; v1.0 är fortfarande en kvalitetsgräns, inte ett datum.

## Ändringar i v0.12
- Specifika produktmodeller i möbelväljaren: Herman Miller Embody (74,93 × 73,66 × 110,49 cm), Samsung Odyssey OLED G8 G85SB (81,36 × 19,28 × 52,23 cm inklusive stativ, 1800R), vit låg BILLY (80 × 28 × 106 cm) samt ett tomt exempelskrivbord med T-ben (200 × 80 × 75 cm). Mått för Embody, G8 och BILLY hämtade från tillverkarsidorna länkade i PRODUCT_MODELS. Embody har ett antaget grafit/svart utförande och standardhöjd. Skrivbordets konstruktion och höjd är exempel, inte verifierad mot användarens möbel.
- Original stiliserad geometri, inte tillverkarens CAD. Embody har skulpterad ryggprofil, bakre stödstruktur, armstöd och femhjulsbas. G8 har segmenterad böjd panel, silverhölje och stativ; BILLY har två justerbara hyllplan, botten och sockel. Skrivbordet saknar inbyggda skärmtillbehör. Färg och mått kan anpassas; detaljproportioner är approximativa.
- Produktregistret PRODUCT_MODELS och productParts ger återanvändbara modelltyper med stabila ID:n. Samma geometri används för 3D-rendering, delkollision och skuggor. Planvyn har särskilda symboler. Produktmodellernas typ-ID bevaras i personliga mallar, bostäder och JSON-export. Nya produkttyper kräver en kodpublicering, men ingen ny renderer. Extern modellimport och automatiskt produktlänk-till-3D finns inte ännu.
- Fiktiv Produktstudio v0.12 publicerad i feeden med fyra färdigplacerade modeller, G8 på bordet; alla tidigare feedposter bevarade. Befintliga bostäder och standardmöbler ändras inte automatiskt. Cache v012.
- 19 geometritester, 21 integrationstester med simulerad DOM, lagring och Canvas-pixelbuffert samt studions parvisa kollisionstest godkända. Ingen verklig visuell WebGL-test; faktisk iPhone-rendering, utseende, prestanda och publicering återstår att verifiera. Nästa milstolpe: utsikt och omgivningsmiljö.

## Ändringar i v0.12.1
- Korrigeringsversion: Embody ska vara bilateralt symmetrisk. Ryggens grå ribbor och sidostöd speglas från mittlinjen och hålls innanför ryggens kontur, bakom klädseln. Armstöden förankras med speglade länkar till underredet. OLED G8:s stativ och infästning hålls bakom skärmytan och ansluter till panelens baksida.
- BILLY:s modell har redan front mot +z. Teststudions rotation ändras från 90 till 270 grader så att öppningen vetter in i rummet. Studio revision 2 publiceras; synken skapar ett separat alternativ om det tidigare exemplaret är sparat. Inga lokala placeringar skrivs över. Produkt-ID, standardmått och lagringsformat bevaras.
- 14 geometriska tester och 3 studiotester godkända (spegling, infästning, skärmfäste, renderingens polygoner, höjdplacering, kollisionskontroll). Ingen faktisk visuell WebGL- eller iPhone-test. Cache v0121. v0.13 reserveras för omgivning/utsikt.

## Ändringar i v0.12.2
- Separat beta för externa 3D-modeller. Externa 3D-modeller · GLB: importera lokal GLB, importera inbyggd testmodell, hämta publicerad katalog, lägg in som separat föremål, koppla till vald flyttbar möbel, återställ eller ta bort importerad geometri. Koppling via valfri assetId i schema v2 och personliga mallar. Originalmått används vid ny placering (5 cm–10 m per axel); koppling skalar modellen till befintlig möbels mått. Front +z, upp +y, meter enligt glTF. Färger från GLB, befintlig planvy/kollision/skuggor från reservmodellen. Nya objekt har lådapproximation. Ingen automatisk CAD-konvertering, exakt mesh-kollision, animation, textur, skinning, Draco/meshopt, sparse accessors eller full PBR. Endast statiska okomprimerade trianglar med FLOAT-positioner och eventuellt heltalsindex, scen- och nodtransformationer, platta materialfärger. Obekanta obligatoriska tillägg avvisas. Avancerade material kan förenklas.
- Lokalt sparad normaliserad geometri i IndexedDB bostadslabbet-assets-v1, bostäder och mallar innehåller referenser. Privat import laddas inte upp; SHA-256-ID där WebCrypto är tillgängligt gör återimport av samma fil möjlig utan dubbletter. Originalfil sparas inte i appen. JSON-export inkluderar endast referensen; behåll originalfiler separat. Borttagna/saknade modeller visas med reservgeometri; befintlig bostadsdata ändras inte. Ingen automatisk backup ännu.
- Max 20 MB och 12 000 trianglar per fil, 20 modeller och 100 000 importerade trianglar totalt, 24 000 externa trianglar per bild. Befintlig WebGL-renderare med CPU-bearbetad geometri; Canvas och övertrasserad budget använder reservmodell. Inga uppmätta iPhone-FPS eller full LOD ännu.
- published-assets.json v1: stabila oföränderliga glb-public-* ID:n, namn, licens och antingen same-origin assets/*.glb eller liten glbBase64 för test. Hämtas via knapp, aldrig godtyckliga URL:er. En original grön kil (12 trianglar) publicerad som exempel; ingen tredjeparts-CAD distribueras. Publicera endast tillgångar med verifierade distributionsrättigheter. Nya modeller kan hämtas utan appkodändring. Modellfiler och manifest går utanför service-worker-cache; importerade meshdata lagras i IndexedDB.
- 14 parser-/geometritester, 18 simulerade integrationstester (DOM, IndexedDB, WebCrypto, nätverk, Canvas) och 5 katalogvalideringstester godkända. Ingen riktig WebGL-, IndexedDB-, nätverks- eller iPhone-test utförd; verklig publicering och mobilprestanda återstår. Cache v0122. Bostadsfeed oförändrad. v0.13 fortfarande utsikt/omgivning.
