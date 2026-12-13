# Mira Arcade 2

Jocs per a la mirada (lector ocular, ratolí o pantalla tàctil). Web: https://utacub.github.io/miraarcade2/

- `index.html`: la closca (portada, menú, opcions, crèdits). La versió es veu a la portada i als crèdits (`VERSION`).
- `jocs/<joc>.html`: cada joc en un HTML únic; la closca l'obre en un iframe del mateix origen només quan s'hi entra.
- `jocs/<joc>/`: els jocs amb diversos fitxers (Ramen de matinada, Batec de tità, Aldarull a Polseguera, Dunes al capvespre, Estiba!, El parc dels gegants, Pluja d'estels i L'exprés daurat), amb el seu `index.html`, models, imatges i so.
- `sw.js` i `offline.json`: instal·lació com a aplicació (PWA) i jocs sense connexió. Des de la finestra «Instal·lar» es poden descarregar tots els jocs o només els que es vulguin; cada joc es desa a part al dispositiu i s'actualitza sol quan canvia. `offline.json` (fitxers, mides i empremtes de cada joc) el genera `closca/offline.py`.

Es genera amb `MA2_GH=<aquest repo> python3 closca/build.py` des de la carpeta de treball del projecte.

## Llicència

Copyright © UTAC (Unitat de Tècniques Augmentatives de Comunicació).

El codi de Mira Arcade 2 és programari lliure: es distribueix amb la llicència **GNU General Public License 3.0 o posterior** (GPL-3.0-or-later), que és al fitxer [`LICENSE`](LICENSE). Es pot fer servir, estudiar, modificar i redistribuir; les versions modificades que es distribueixin s'han de publicar amb la mateixa llicència i amb el codi font, i s'han de conservar els avisos d'autoria.

Els continguts propis (il·lustracions, animacions, sons, música, veus i models 3D) tenen la llicència **Creative Commons Reconeixement-NoComercial-CompartirIgual 4.0** (CC BY-NC-SA 4.0), que és al fitxer [`LICENSE-CONTINGUTS.md`](LICENSE-CONTINGUTS.md). Cal citar «Mira Arcade 2, UTAC (Unitat de Tècniques Augmentatives de Comunicació)», no se'n permet l'ús comercial i les adaptacions s'han de compartir amb la mateixa llicència. Els logotips i els recursos de tercers en queden fora, com s'explica en aquell fitxer.
