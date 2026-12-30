# Musikkryss

Gör ett eget musikkorsord till festen, gratis och direkt i webbläsaren: https://emil410lind-cmyk.github.io/musikkryss/

- **Låtar.** Sök bland knappt 500 000 låtar och välj frågor. Varje låt får en QR-kod som öppnar den i Spotify eller på YouTube.
- **Frågor om en person eller ett par.** Färdiga frågor för födelsedag, barnkalas, bröllop, möhippa och svensexa, student och jul. Fyll i svaren, hoppa över resten och skriv egna frågor.
- **Hemligt ord** som göms i krysset.
- **Sju mallar för utskrift**, i A4 eller A3, med eget foto, facit och värdens låtlista.
- **Gästerna kan lösa krysset i mobilen** genom att skanna en kod. Hela krysset ligger i länken, utan svaren.

## Så fungerar sidan

Sidan är vanliga filer utan server, inloggning eller spårning. Krysset och fotot sparas bara i besökarens egen webbläsare. Lägg filerna på valfritt webbhotell, eller slå på GitHub Pages för grenen `main`.

| Fil | Gör |
| --- | --- |
| `index.html`, `app.js`, `stil.css` | Sidan där man gör krysset |
| `person.js`, `fragor.js` | Frågor om personer och låtar |
| `motor.js`, `byten.js` | Lägger krysset med så många korsningar som möjligt |
| `mall.js` | Mallarna, förhandsvisningen och PDF:en |
| `kod.js`, `gast.html`, `gast.js`, `gast.css` | Gästernas sida och länken dit |
| `latar.json`, `artister.json`, `mer2.json` | Låtbiblioteket |

## Källor och licenser

- Uppgifter om låtar och artister: [Wikidata](https://www.wikidata.org/), [MusicBrainz](https://musicbrainz.org/) och [ListenBrainz](https://listenbrainz.org/), fria data (CC0).
- [jsPDF](https://github.com/parallax/jsPDF) och [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), MIT-licens.
- Typsnitten Familjen Grotesk, Shrikhand, Bodoni Moda, Alfa Slab One, Berkshire Swash och Fredoka, SIL Open Font License. Filerna `ts-*.ttf` är förkortade versioner med egna namn. Licenserna finns i mappen `licenser`.

Musikkryss har inget samband med Spotify eller YouTube. Koderna är vanliga länkar, och ingen musik ligger på sidan.
