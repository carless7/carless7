# carles.sh: segona direcció visual

**Data:** 23 de desembre de 2026. **Estat:** implementada, sense desplegar.

Aquest document substitueix les decisions visuals de juliol. El document i les revisions d'aleshores ja no són al repositori. L'arquitectura, les rutes i el comportament de Spotify no canvien.

Captures d'abans i després, mateixa còpia local i mateix estat (Spotify sense connexió): [docs/reviews/2026-12-23-visual](../reviews/2026-12-23-visual/). Fitxers `pàgina-amplada-before.webp` i `pàgina-amplada-after.webp`, a 1440×900, 1024×768 i 390×844.

## Per què la versió de juliol no funcionava

La primera revisió la va aprovar amb 36,3 sobre 40 i la segona no hi va trobar cap desviació. Totes dues comprovaven si la implementació complia el document, no si la web s'assemblava al concepte. El problema era al document:

- **Prohibia les imatges.** La secció 4 descartava paisatges i imatgeria decorativa. Frutiger Aero és sobretot imatge: cel, herba, aigua, objectes 3D. Sense això només quedaven degradats de CSS.
- **Tot era la mateixa finestra.** Benvinguda, estat, projectes i música compartien caixa, barra de títol i etiqueta. Semblava un tauler d'administració pintat de blau.
- **Res no era d'en Carles.** Una bola amb una «C» i un horitzó genèric. Amb el nom tapat, podia ser de qualsevol.
- **El text parlava de la web, no de la persona.** «Entrance hall», «Room 03», «Site status», «checks live API».
- **La música sense connexió repetia l'error tres vegades** i no oferia res més.

## Què s'ha implementat

| Zona | Decisió |
|---|---|
| Capçalera | Panorama 3D de la Seu Vella sobre el Segre, logotip dibuixat i herba amb rosada. Retall propi per a mòbil. |
| Navegació | Cinc pestanyes de vidre amb icona 3D i text. L'activa és verda. En mòbil caben en una sola fila. |
| Inici | Tres columnes: enllaços i postal, escriptori amb SpotifAI com a peça principal, i música. |
| Música | Un equip de música amb pantalla real en HTML. Artistes i llistes només apareixen si hi ha dades. Un sol avís si Spotify no respon. |
| Projectes | Dues carpetes de plàstic i una nota per al que encara no es pot ensenyar. |
| Sobre mi | Postal de Lleida, fitxa de dades i aficions amb icones. |
| Enllaços | Directori amb adreces visibles i botó de 88×31 per enllaçar la web. |
| 404 | Brúixola i camí de tornada. |

Tot l'art és original i surt del codi de [carles-sh/art](../../carles-sh/art/README.md). El concepte s'ha fet servir com a referència, no com a fons.

### Contingut retirat o canviat

- «Updated July 2026», «checks live API» i altres estats fixos que semblaven dades en directe.
- L'any «2026» i l'etiqueta «Active research» de SpotifAI: no hi havia cap font que ho confirmés. El README diu que l'eina no està disponible i ara la fitxa ho diu.
- La navegació repetida del peu.
- Els favicons eren els d'Astro per defecte. Ara són la torre de la Seu Vella.

### Sense canvis

Les tres API de Spotify, `src/lib`, les proves, `astro.config.mjs`, `wrangler.jsonc`, les dependències, el flux de GitHub Pages i els dos `CNAME`.

## Comprovacions

- Prova automàtica, compilació i `deploy:dry-run`: correctes amb Node 24.
- Còpia local servida amb `npm run preview`: les cinc pàgines responen 200, una adreça inexistent 404 i les tres API 503 sense credencials, com abans.
- Sis pàgines a 1440, 1024 i 390 píxels, i Inici també a 375, 360 i 320: sense desbordament horitzontal.
- Tabulador a totes les pàgines: focus visible a cada parada. Sense JavaScript, Música explica què falta.
- Estats de Spotify provats amb dades simulades: sonant, en pausa, aturat, llistes buides, errors parcials i error total.

**No comprovat:** dades reals de Spotify (no hi ha credencials locals), altres navegadors que no siguin Chrome, un mòbil físic i un lector de pantalla.

## Què necessita contingut d'en Carles

1. Una foto pròpia per a «Sobre mi». Ara hi ha la postal de Lleida.
2. Una explicació real de SpotifAI: problema, paper d'en Carles, resultats i captures.
3. Confirmar que l'adreça de LinkedIn és correcta. LinkedIn bloqueja la comprovació automàtica.
4. Fotografies seves, si vol que l'afició tingui una pàgina.
5. Discos o llistes preferides, si vol que Música tingui contingut propi quan Spotify no respon.

## Producció

Res d'aquest document està publicat. El domini públic encara serveix la versió del 3 de juliol de 2026 (comprovat el 23 de desembre). No s'han tocat DNS, secrets, Pages ni Cloudflare. El desplegament és una operació a part: `npm run build` i `npm run deploy` des de `carles-sh`, amb Node 22.18 o superior i els secrets `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` i `SPOTIFY_REFRESH_TOKEN` configurats al Worker.
