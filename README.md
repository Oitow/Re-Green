# RE:GREEN 🌱

**Keim 01 · v0.1** — Ein kleiner 3D-Planet für Handy und Desktop. Ein Sammler, eine Recyclingstation und 60 Schrottplätze. Wie schnell machst du daraus einen Wald?

[ReGreen.html herunterladen](https://raw.githubusercontent.com/Oitow/Re-Green/main/ReGreen.html) und lokal in einem Browser mit WebGL 2 öffnen. Die Einzeldatei enthält Three.js, Grafik und Spiellogik. Falls der Browser Quelltext anzeigt, den Link als Datei speichern. Alternativ das Repository über einen statischen Webserver starten. Die modulare index.html lädt Three.js 0.180.0 von jsDelivr.

## Erste Runde

1. Der Sammler fährt automatisch los. Jede Rückkehr bringt drei Teile. Tippe auf einen Schrotthaufen, um ihn vorzuziehen.
2. Baue nach zwei Lieferungen einen Pflanzer. Er sucht freie Stellen mit grünem Ring und pflanzt dort Wald.
3. Kaufe weitere Sammler (9 Teile) oder Pflanzer (6). Nach sechs Lieferungen schafft ein Blitzbot (15) die doppelte Fahrgeschwindigkeit.
4. Begrüne alle 60 Plätze. Es gibt keinen Zeitdruck und keine laufenden Kosten.

Ziehe zum Drehen, zoome mit zwei Fingern, Mausrad oder ±. Das Robotersymbol wechselt zwischen den Bots. Das Haus zeigt die Station. Ziehen beendet die Verfolgung. Ein Tipp auf einen Wald vergrößert ihn.

Die Pause zeigt den Stand und erlaubt einen Neustart mit Bestätigung. Automatisches Speichern alle drei Sekunden im Browser, sofern lokaler Speicher verfügbar ist. Bei lokal geöffneten Dateien hängt die Speicherung vom Browser und Dateipfad ab. Die Simulation ruht im Hintergrund.

## Entwicklung

Mit Node 22 oder neuer im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080
```

- sim.mjs verwaltet Flotten, Aufträge, Materialbilanz und Wachstum unabhängig von der Darstellung.
- world.mjs verwaltet Kugel, Kamera, Licht, Standortauswahl und Animation.
- models.mjs erzeugt die Modelle prozedural und fasst Bauteile je Modell in einer Geometrie zusammen.
- main.mjs verbindet Oberfläche, Eingabe, Spielstände und Zeitschritte.
- test.mjs prüft zwei vollständige Runden mit regelmäßigem Wiederladen, eindeutigen Aufträgen und Teilebilanz.
- build.mjs erzeugt ReGreen.html neu. Bitte die Quelldateien bearbeiten und das neu gebaute Spiel mit einchecken.

[Projektplan und nächste Meilensteine](PLAN.md)
