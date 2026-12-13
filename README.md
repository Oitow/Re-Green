# RE:GREEN · Terra 02

[Im Browser spielen](https://oitow.github.io/Re-Green/ReGreen.html?v=0.2.0) · [Erster Prototyp Keim 01](https://oitow.github.io/Re-Green/Keim01.html) · [Projektplan](PLAN.md)

Ein Roboter setzt eine verlassene Welt instand. Jede Lieferung ist ein Bauteil. Baue aus deinen Funden eine Flotte, gib den Bots Namen und beobachte ihre Arbeit aus der Nähe.

## Die erste Minute

1. PIP-01 sammelt automatisch. Lass ihn fünf Teile bringen. Öffnest du die Werkstatt, pausiert die Simulation.
2. Unter **Werkstatt** wartet dann ein Vorschlag für deinen ersten Pflanzer. Du kannst einzelne Module antippen, den Bot drehen und ihn benennen. **Bot bauen** verbraucht je ein Teil pro Steckplatz.
3. Über **Flotte** baust du vorhandene Bots um. Ausgebaute Teile bleiben im Lager. Der Umbau startet den Bot wieder an der Station. Eine laufende Bergung legt er am Fundort ab.
4. Über das Globussymbol siehst du den ganzen Planeten. Das Haus bringt dich zurück. Mit dem Robotersymbol wechselst du zwischen Fahrzeugen. Streichen dreht, zwei Finger oder das Mausrad zoomen. Antippen priorisiert den nächsten passenden Auftrag.

## 13 Module und 96 Kombinationen

| Steckplatz | Wirkung |
| --- | --- |
| Rahmen | Leichtbau fährt 15 % schneller. Lastträger bergen bei jeder zweiten Lieferung ein weiteres Teil. |
| Antrieb | Reifen verlieren im Geröll Tempo. Raupen halten die Geschwindigkeit. Rotoren fliegen 30 % schneller. |
| Kopf | Sammler bergen Schrott. Pflanzer begrünen freie Stellen. Zerleger öffnen große Wracks. Scouts untersuchen blaue Ringe. |
| Antenne | Der Funkstab aktiviert das schnelle Reisetempo ab 24 m Reststrecke, das Radar schon ab 12 m. |
| Energie | Der Akku liefert die Grundleistung. Das Solarpack verkürzt Arbeitspausen um 40 %. |

Sammler transportieren auch die Funde von Scouts und Zerlegern. Große Wracks enthalten zusätzliche Raupen oder Lastträger. Unter blauen Ringen liegen Rotoren, Solarpacks oder Radar. Fehlende Teile lassen sich als Vorschau ausprobieren. Ein Umbau ist erst möglich, wenn alle Teile verfügbar sind.

## Speichern und Technik

Terra 02 hat 600 Standorte, einen Radius von 100 Spieleinheiten und einen eigenen lokalen Speicherstand. Der Stand von Keim 01 bleibt im selben Browser unter dem bisherigen Schlüssel erhalten. Kein Konto, keine Offline-Simulation. Neustart im Pausenmenü mit Bestätigung.

Für die Entwicklung mit Node 22 oder neuer im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080
```

Die modulare index.html lädt Three.js 0.180.0 von jsDelivr. Die gebaute ReGreen.html enthält alles einschließlich Three.js und kann auch lokal in einem WebGL-2-Browser geöffnet werden. Für gleichbleibende Spielstände denselben Browser und dieselbe Adresse verwenden.

- sim.mjs verwaltet Teile, Aufträge, Materialbilanz und Wachstum unabhängig von der Darstellung.
- world.mjs verwaltet Terrain, Kamera, Licht, Standortauswahl und Montageansicht.
- bot.mjs erzeugt die fünf austauschbaren Baugruppen. models.mjs erzeugt Station, Schrott, Felsen und Vegetation.
- workshop.mjs steuert die Vorschau. main.mjs verbindet Oberfläche, Eingabe, Spielstände und Zeitschritte.
- test.mjs prüft die erste Flotte, Umbau während einer Bergung, Teilebilanz, Wiederladen, eindeutige Aufträge und einen vollständigen Durchlauf.
- build.mjs erzeugt ReGreen.html neu. Bitte die Quelldateien bearbeiten und das neu gebaute Spiel mit einchecken.
