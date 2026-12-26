# Rune Bastion

Browser-Game (Tower Defense) nach dem Vorbild von Burbenog TD (Warcraft 3). Stand 5.9 vom 25.12.2026.
Live als privates Artifact: https://claude.ai/artifact/H1PTWkqzL2B9p8UAk94KmY
Antworten an den Nutzer auf Deutsch, Texte im Spiel auf Englisch.

## Arbeitsweise
- Nur ändern, was verlangt ist. Folgeanpassungen, Verbesserungen und entdeckte Fehler nennen und vorher nachfragen.
- Widersprechen, wenn ein Wunsch nicht sinnvoll scheint, und eine Alternative vorschlagen.
- Vor Neuem prüfen, ob es die Funktion im Spiel schon gibt.
- Unsicherheiten klar benennen, zum Beispiel die Zahl der simulierten Partien.
- Nach jedem fertigen Paket diese Datei (Stand, Entscheidungen, Offen) aktualisieren und committen.

## Starten und prüfen (alles aus dem Projektordner)
- Spiel: `node serve.mjs`, dann http://localhost:8123 (nicht per Doppelklick auf index.html, das Spiel nutzt Module)
- Syntax: `node --check game/game.js`
- Mechaniken: `node sim/unit56.js` und `node sim/unit57.js`, am Ende muss `bad []` stehen
- Balance: `node sim/bot12.js aim <Partien je Karte> n 0 out/a.json <Governor-Ziffern, z. B. 05> 8`, dann `node sim/rep2.js out/a.json`. `ASC=4` davor setzt die Aufstiegsstufe. Zielwert Normal: rund 70 % Siege
- Alte Spielstände: vorherige Fassung von `game/` nach `alt/` kopieren, dann `node sim/mig.js alt`
- Bilder (Python mit Playwright, Server muss laufen): `python3 sim/look.py`, `sim/ui56.py`, `sim/s57.py <Szenen.json>`. Ausgabe in `out/`
- `sim/unit.js`, `s54.py`, `s55.py` sind ältere Prüfungen und können nicht mehr passen

## Aufbau
- `game/game.js`: alle Regeln, läuft auch ohne Browser (`Rune`). Wichtig: roster, natures (Schuleigenschaften), masteries (Stufe III), hybrids, triples mit rite(), ultimateStats mit reign(), ways (Wege), strikes, shape() (baut einen Turm aus Bauplan, Meisterschaft und Weg)
- Oberfläche: `ui.js`, `control.js`, `deck.js`, `hud.js`, `depth.js`, `core.css`
- Grafik (three.js): `gfx`, `surface`, `scene`, `towers`, `foes`, `fx`, `world` (`.mjs`)
- `game/models.mjs`: gepackte 3D-Modelle, nie von Hand ändern und nicht ganz einlesen (6 MB)
- `sculpt/`: Python-Quellen der Modelle (numpy, scipy, scikit-image, fast-simplification). Einzelnes Modell: `python3 sculpt/run.py <Modul> <Nr>`, dann `python3 sculpt/packadd.py <Name>`. `pack.py` nur verwenden, wenn alle Modelle in `out/` liegen, sonst gehen die anderen verloren
- `tex/make.py`: Oberflächentexturen
- Nach Änderungen die Versionsnummer `?v=` in `index.html` und `control.js` erhöhen, sonst lädt der Browser alte Dateien

## Live-Artifact aktualisieren
- Immer dasselbe Artifact, nur geänderte Dateien ersetzen. Die Ordner `v2/`, `v44/`, `classic/` im Artifact sind alte spielbare Fassungen und bleiben unverändert
- Vorher prüfen, ob dort inzwischen eine neuere Version liegt. Eingeladene Gäste sehen neue Versionen ebenfalls

## Entscheidungen des Nutzers
- Er spielt immer Veteran. Balance daher dort beurteilen (`vet` statt `n` beim Bot), Normal nur gegenprüfen. Zielwert für Veteran noch offen
- Grafik hat Vorrang, realistisch und düster mit kräftigen Zauberfarben
- Upgrades, die nur Schaden bringen, und teurere Türme, die nur stärkere Mischungen sind, findet er langweilig
- Jede Schule hat eine Stärke und einen Preis. Fire und Stone treffen keine Flieger, Flieger kommen erst ab Welle 10, Hybride sind frei von diesen Schwächen
- Den Dragon Shrine findet er besonders gelungen
- Abgelehnt: steuerbarer Held, Koop als Schwerpunkt, gegnerischer Feldherr, Schwur oder Bund für ein oder zwei Schulen, Beutestücke für Türme, Türme mit Geschichte, sich verändernde Karten, tägliche Herausforderung, Weiterspielen nach dem Sieg, 60 Wellen

## Stand
- 12 Governors, darunter Maris (Water) und Jinhai (Jade), seit 5.7
- Alle Hybride, Dreierkombis (5.7) und zwölf Ultimates (5.8) haben eigene Mechaniken
- 5.9: „All <Turm>“ und „All towers“ upgraden mehrere Türme auf einmal
- Balance 5.8, simuliert: Normal 71 % (768 Partien). Schwer: Zephyra 42 %, Selyra 61 %. Leicht: Neressa 89 %, Morvane 88 %. Schwerste Karten: Ember Gorge und Fjordwatch 55 %

- Balance 5.9 auf Veteran, simuliert (768 Partien): 51 %. Karten (je 96): Twin Gates 73, Westwatch 65, Serpent Pass 52, Ember Gorge 35, Fjordwatch 34, Thorn Spiral 39, Twin Coil 54, Labyrinth 54 %. Governors (je 64): Zephyra 28, Vaelkor 34, Selyra 39, Maris 39, Ilyne 41, Jinhai 44, Morvane 50, Torvak 53, Aldren 59, Bramm 59, Aurelia 70, Neressa 92 %

## Offen
- Schwierigkeit bei der Kartenwahl anzeigen (vorgeschlagen, unbeantwortet)
- Zephyra stärken, Ember Gorge und Fjordwatch entschärfen (zurückgestellt)
- Echtes Handy und echte Grafikkarte sind ungetestet
- Ideen: größeres Spielfeld (überall 13×9), Gegner, die Türme angreifen
