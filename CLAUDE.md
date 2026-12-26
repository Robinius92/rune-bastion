# Rune Bastion

Browser-Game (Tower Defense) nach dem Vorbild von Burbenog TD (Warcraft 3). Stand 5.9.1 vom 26.12.2026 (live noch 5.9).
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
- 5.9.1, nur Veteran: Heiler heilen 8 % statt 12 %. In Welle 28 sind die zusätzlichen Veteran-Truppen Shield statt Healer. Normal ist unverändert
- Balance auf Veteran, simuliert (je 768 Partien): vor 5.9.1 51 %, danach 57 %. Karten (je 96): Twin Gates 69, Westwatch 77, Serpent Pass 55, Ember Gorge 46, Fjordwatch 39, Thorn Spiral 52, Twin Coil 60, Labyrinth 56 %. Governors (je 64): Selyra 36, Zephyra 39, Vaelkor 45, Maris 45, Ilyne 50, Morvane 52, Bramm 52, Aldren 59, Torvak 66, Jinhai 66, Aurelia 80, Neressa 92 %
- Ohne jede Heilung wären es 66 % (384 Partien). 6 % statt 8 % Heilung brachte keinen messbaren Unterschied (384 Partien)

## Offen
- Schwierigkeit bei der Kartenwahl anzeigen (vorgeschlagen, unbeantwortet)
- 5.9.1 ins Live-Artifact übernehmen (`game.js`, `index.html`), braucht Zustimmung
- Auf Veteran: Fjordwatch und Ember Gorge entschärfen, Selyra und Zephyra stärken, Neressa ist zu stark. Vorgeschlagenes Ziel rund 60 %, unbestätigt
- Echtes Handy und echte Grafikkarte sind ungetestet
- Ideen: größeres Spielfeld (überall 13×9), Gegner, die Türme angreifen
