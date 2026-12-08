# Utveckla Bostadslabbet

## Produkt och plattform

- Omvandla bostadsritningar till interaktiva 3D-modeller som går att utforska och möblera. Ritningar tolkas till modell-JSON. Dagens app körs statiskt i webbläsaren.
- Utveckla för iPhone i första hand. Kontrollera appen både i Safari och när den öppnas som PWA från hemskärmen.
- Stöd planritning, roterbar 3D-vy och förstapersonsperspektivet Gå runt. Vyerna delar samma modell. v0.6 ritar dem i Canvas med rundade möbelpolygoner och begränsad djupbuffert för korrekt överlappning.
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

- Möbler i v0.6: bibehåll angivna fotavtryck, rotation och lagringsformat. För skrivbord, stolar och bokhyllor betyder rotation 0 att framsidan vetter åt +z. Ändra inte gamla möbleringars lagrade rotation automatiskt. Full ny grafikmotor och ljussättning är planerad senare.
