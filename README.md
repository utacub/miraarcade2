# Mira Arcade 2

Jocs per a la mirada (lector ocular, ratolí o pantalla tàctil). Web: https://utacub.github.io/miraarcade2/

- `index.html`: la closca (portada, menú, opcions, crèdits). La versió es veu a la portada i als crèdits (`VERSION`).
- `jocs/<joc>.html`: cada joc en un HTML únic; la closca l'obre en un iframe del mateix origen només quan s'hi entra.

Es genera amb `MA2_GH=<aquest repo> python3 closca/build.py` des de la carpeta de treball del projecte.
