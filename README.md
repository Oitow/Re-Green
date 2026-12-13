# RE:GREEN · Nova 03

[Im Browser spielen](https://oitow.github.io/Re-Green/ReGreen.html?nova=03) · [Terra 02](https://oitow.github.io/Re-Green/Terra02.html) · [Erster Prototyp Keim 01](https://oitow.github.io/Re-Green/Keim01.html) · [Projektplan](PLAN.md)

Ein Roboter setzt eine verlassene Welt instand. Jede Lieferung ist ein Bauteil. Baue aus deinen Funden eine Flotte, gib den Bots Namen und beobachte ihre Arbeit aus der Nähe.

## Werkstatt und Forschung

Du startest mit PIP-01, einem langsamen Zweibeiner. Jeder Neustart erzeugt eine neue Welt. Den sechsstelligen Weltcode siehst du im Pausenmenü. Die Fundstellen, Gesteinsschichten und Höhen bleiben beim Laden erhalten.

Jede Lieferung bringt zusätzlich zu den Teilen Forschungskerne. Basalt ergibt einen Kern, Kupfer zwei und Quarz drei. Reifen verlieren auf Basalt Tempo. Durch das Labor sind 17 Verbesserungen in vier Bereichen verfügbar.

- **Antrieb** – Federknie, Seilwinde, Segelmodus und Faltantrieb.
- **Bergung** – Magnetsieb, Quarzresonanz, Echolot und Gussform.
- **Natur** – Sporenpost, Wurzelnetz, Zeitraffer und Symbiose.
- **Bauwerft** – MIKA, Plasmaschweißgerät, Kurzstreckenportal, die zweite Baudrohne LUMI und Überdruck.

## Erste Schritte

1. PIP-01 sammelt automatisch. Erhöhe mit den ersten drei Kernen im Labor die Schrittgeschwindigkeit. Lass ihn die ersten fünf regulären Teile bringen. In Werkstatt, Labor und Pausenmenü ruht die Simulation.
2. Unter **Werkstatt** wartet dann ein Vorschlag für deinen ersten Pflanzer. Du kannst einzelne Module antippen, den Bot drehen und ihn benennen. **Bot bauen** verbraucht je ein Teil pro Steckplatz.
3. Über **Flotte** baust du vorhandene Bots um. Ausgebaute Teile bleiben im Lager. Der Umbau startet den Bot wieder an der Station. Eine laufende Bergung legt er am Fundort ab.
4. Über das Globussymbol siehst du den ganzen Planeten. Das Haus bringt dich zurück. Mit dem Robotersymbol wechselst du zwischen Fahrzeugen. Streichen dreht, zwei Finger oder das Mausrad zoomen. Antippen priorisiert den nächsten passenden Auftrag.

## Bauaufträge

Öffne **Labor → Bauaufträge**. Die Bauwerft für 8 Kerne schaltet MIKA frei. Tippe auf einen geräumten Platz oder wähle ihn in der Liste aus. Der Bohrturm kostet 4 Kerne und fördert alle zehn Sekunden je nach Gestein. Ein Sammeldepot verkürzt Rückwege. Ein Sporendom bepflanzt freie Flächen im Radius von 25 m.

Die Drohnen transportieren Baumaterial zur Baustelle und montieren drei Stufen. Die Zwillingswerft ermöglicht zwei parallele Aufträge. Weitere Projekte warten in der Liste. Der Baufortschritt wird gespeichert. Die Bauwerke sind permanent. Auf einem Bauplatz bleibt das Gelände begrünbar, dort wächst kein Baum durch das Bauwerk.

## 14 Module und 128 Kombinationen

| Steckplatz | Wirkung |
| --- | --- |
| Rahmen | Leichtbau fährt 15 % schneller. Lastträger bergen bei jeder zweiten Lieferung ein weiteres Teil. |
| Antrieb | Beine starten mit 2 m/s, Reifen mit 5,2 m/s, Raupen mit 5,8 m/s und Rotoren mit 8,5 m/s. |
| Kopf | Sammler bergen Schrott. Pflanzer begrünen freie Stellen. Zerleger öffnen große Wracks. Scouts untersuchen blaue Ringe. |
| Antenne | Der Funkstab aktiviert das schnelle Reisetempo ab 24 m Reststrecke, das Radar schon ab 12 m. |
| Energie | Der Akku liefert die Grundleistung. Das Solarpack verkürzt Arbeitspausen um 40 %. |

Sammler transportieren auch die Funde von Scouts und Zerlegern. Große Wracks enthalten zusätzliche Raupen oder Lastträger. Unter blauen Ringen liegen Rotoren, Solarpacks oder Radar. Fehlende Teile lassen sich als Vorschau ausprobieren. Ein Umbau ist erst möglich, wenn alle Teile verfügbar sind.

## Speichern und Technik

Nova 03 hat 600 Standorte, einen Radius von 100 Spieleinheiten und einen eigenen lokalen Speicherstand. Der Stand von Terra 02 und Keim 01 bleibt im selben Browser unter dem bisherigen Schlüssel erhalten. Kein Konto, keine Offline-Simulation. Neustart im Pausenmenü mit Bestätigung.

Für die Entwicklung mit Node 22 oder neuer im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080
```

Die modulare index.html lädt Three.js 0.180.0 von jsDelivr. Die gebaute ReGreen.html enthält alles einschließlich Three.js und kann auch lokal in einem WebGL-2-Browser geöffnet werden. Für gleichbleibende Spielstände denselben Browser und dieselbe Adresse verwenden.

- geology.mjs erzeugt die Welt aus dem gespeicherten Startwert. projects.mjs steuert Forschung, Bau und Produktion. lab.mjs enthält die Bedienung.
- sim.mjs verwaltet Teile, Aufträge, Materialbilanz und Wachstum unabhängig von der Darstellung.
- world.mjs verwaltet Terrain, Kamera, Licht, Standortauswahl und Montageansicht.
- bot.mjs erzeugt die fünf austauschbaren Baugruppen. models.mjs erzeugt Station, Schrott, Felsen und Vegetation.
- workshop.mjs steuert die Vorschau. main.mjs verbindet Oberfläche, Eingabe, Spielstände und Zeitschritte.
- test.mjs prüft die erste Flotte, Umbau während einer Bergung, Teilebilanz, Wiederladen, eindeutige Aufträge und einen vollständigen Durchlauf.
- build.mjs erzeugt ReGreen.html neu. Bitte die Quelldateien bearbeiten und das neu gebaute Spiel mit einchecken.
