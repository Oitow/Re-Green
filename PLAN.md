# RE:GREEN · Projektplan

## Spielidee

Ein Roboter setzt eine verlassene Welt instand. Jede Lieferung ist sichtbar, jedes neue Stück Wald bleibt. Die Spieler entscheiden, wo die Flotte zuerst arbeitet und welche Engpässe sie mit dem nächsten Bau beheben. Eine Runde soll auch mit nur einem Sammler und einem Pflanzer ohne weitere Eingaben zu Ende gehen.

## 0.1 · Keim 01

Der Startplanet hat 60 gleichmäßig verteilte Aufträge. Pro Lieferung gibt es drei Teile, insgesamt also 180. Der erste Pflanzer hat Vorrang, damit niemand das gesamte Material vorzeitig ausgibt. Ein Auftrag wechselt von Schrott zu Transport, freier Fläche, Wachstum und schließlich Wald. Ein Bot reserviert jeweils genau ein Ziel. Die Wege folgen Großkreisen. Dekorationen haben noch keine Kollision.

**Abnahme** Der erste Pflanzer ist in unter zehn Simulationssekunden erschwinglich. Zwei Bots und eine größere Flotte erreichen jeweils 100 Prozent. Auch nach dem Laden bleibt die Summe aus ausgegebenen und verfügbaren Teilen gleich dem Lieferwert. Alle Aktionen sind mit einer Hand oder per Maus erreichbar.

## 0.2 · Terra 02 und die Werkstatt

Der zehnfache Radius gibt der Flotte längere Strecken und 600 Ziele. Die Werkstatt ersetzt den Direktkauf durch fünf Steckplätze. Die ersten fünf Funde ergeben einen Pflanzer. Die Folgefunde ermöglichen den Bau von Zerlegern, Scouts und weiteren Sammlern. Beim Wechsel der Aufgabe bleiben ausgebaute Teile im Lager. Spezialfunde ergänzen die regulären Lieferungen.

**Abnahme** Im Hochformat einen Bot aus Fundteilen bauen, umbenennen und nach erneutem Laden wiederfinden. Fehlende Köpfe nur zur Vorschau zulassen. Ein abgebrochener Transport darf weder Teile duplizieren noch Schrott vernichten. Eine Flotte aus allen vier Rollen kann 600 Standorte vollständig begrünen.

**Grenzen** Dekoration und Fahrzeuge haben noch keine gegenseitige Kollision. Die Solarenergie ist zunächst ein Zeitbonus. Große Entfernungen aktivieren einen Reisemodus. Der Planet ist ein zusammenhängendes Höhenfeld mit Geröll und Sand. Das Lager zeigt Teile pro gewähltem Steckplatz.

## 0.3 · Nova 03

Ein langsamer Zweibeiner eröffnet die Runde. Die prozedurale Kugel verbindet Höhen, geologische Regionen und Rohstoffertrag. Aus den Kernen der Bergung finanzieren die Spieler 17 Forschungen, unabhängige Baudrohnen und permanente Anlagen. Die Oberflächenregeneration und das Bauen können parallel laufen.

**Abnahme** Ein gespeicherter Weltcode ergibt wieder dieselben Standorte und Höhen. MIKA und LUMI bauen an getrennten Standorten. Bohrturm, Sammeldepot und Sporendom erfüllen ihre jeweiligen Funktionen auch nach dem Laden. Beide Testflotten können alle 600 Standorte begrünen.

**Grenzen** Keine Kollision mit Felsen und keine physikalische Bodensimulation. Die Geologie bestimmt Terrain, Fahrtempo und Erträge. Die Beine sind gelenkig animiert. Gebäude entstehen auf festen, geräumten Standorten. Kein Fortschritt bei geschlossenem Spiel.

## 0.4 · Orbis und die Schrottfelder

Der Radius wächst von 100 auf 1.000 m. Das Startgebiet behält die kurzen ersten Wege. Außerhalb liegen 99 weitere Fundgebiete. Hügel, Gebirgszüge und Einschlagkrater prägen das Gelände. Die ersten beiden Krater sind über die Erkundungsfunktion erreichbar. Der Zerleger baut Großmaschinen und Funkmaste von oben nach unten ab. Sammler übernehmen die Reststücke.

**Abnahme** Die ersten fünf Fundstellen liegen unter acht Meter von der Station entfernt. Der Terrain-Test prüft Kraterboden, Rand und Höhenunterschiede. Drei Testwelten behalten den Turmfortschritt beim erneuten Laden. Zwei Flotten begrünen alle 2.400 Stellen mit und ohne Forschung.

**Grenzen** Die Zerlegung nutzt sichtbare Modellstufen. Es gibt keine Einsturzphysik oder Kollisionsumfahrung. Die Überlandfahrt komprimiert lange Wege. Ältere Spielstände bleiben bei ihren jeweiligen Planeten.

## 0.4.1 · Lesbarkeit und Natur

- Auf einem echten Android-Gerät Bildzeiten, Wärme und Bedienbarkeit zwischen 1 und 20 Bots messen. Schattenqualität und Auflösung bei Bedarf begrenzen. Ziel sind stabile 30 Bilder/s auf Mittelklassegeräten, 60 bei ausreichender Leistung.
- Ladezustand, Rückweg und Ziel des ausgewählten Bots anzeigen. Freie Arbeitsflächen und ausstehende Lieferungen getrennt zählen.
- Bei 25 Prozent Blumen, bei 50 Prozent Bestäuber und bei 100 Prozent eine kurze Abschlussansicht mit Vergleich zum Start. Geräusche mit Stummschaltung. Prüfen, ob der Unterschied schon in der Fernansicht erkennbar ist.

## 0.4.2 · Logistik

Zwei bis drei Sektoren mit unterschiedlichen Fahrtzeiten. Spieler entscheiden zwischen schnellen Sammlern und einer zweiten Station. Eine Vorschau zeigt gesparte Fahrzeit. Prüfen, dass ein einzelner Sammler alle Plätze erreichen kann und kein Ausbau für den Sieg zwingend nötig ist.

## 0.4 · Wasser und Module

Auf einem zweiten Planeten müssen Wasserbots trockene Flächen vor dem Pflanzen bewässern. Die bestehenden Module um eine Pumpe und einen Tank erweitern. Vorab die Kosten gegen die endliche Rohstoffmenge testen. Grundfunktionen und Rückbau müssen immer verfügbar sein.

## 1.0 · Kleine Kampagne

Drei eigenständige Planeten mit unterschiedlichen Umweltproblemen, Auswahl über eine Sternkarte, getrennte Spielstände mit Versionsmigration und Export. Abschluss nach dem dritten Planeten, freie Wiederholung. Erst nach Spieltests entscheiden, ob weitere Planeten oder eine längere Wirtschaft sinnvoll sind.

## Bewusste Grenzen

In der ersten Version keine Konten, Server, Offline-Erträge, komplexe Fabriken oder monetären Käufe. Der nächste Ausbau richtet sich danach, ob Zuschauen, Ausbauen und gezielte Aufträge auch bei der zweiten Runde Spaß machen.
