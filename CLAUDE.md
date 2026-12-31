# Rune Bastion

Browser-Game (Tower Defense) nach dem Vorbild von Burbenog TD (Warcraft 3). Live ist 6.10.1 seit 31.12.2026 (berichtigte Turmtexte), Commit `5750bf4`, im Live-Artifact die Version `1798703247-e48a`. Zurück zu 6.10: Commit `d330d7e`, im Live-Artifact die Version `1798701945-9d33` (Spielstände laufen weiter, fünf Türme wirken dort wieder falsch). Zurück zu 6.9.1: Commit `70a8309`, im Live-Artifact die Version `1798701165-7f43` (Spielregeln und Spielstände sind gleich). Zurück zu 6.9: Commit `506c5c5`, im Live-Artifact die Version `1798700628-56c3` (Spielregeln und Spielstände sind gleich). Zurück zu 6.8: Commit `28efebd`, im Live-Artifact die Version `1798699491-9e4a` (Spielregeln und Spielstände sind gleich). Zurück zu 6.7.1: Commit `065a563`, im Live-Artifact die Version `1798668493-ecb1` (Spielstände laufen weiter, geprüft mit allen 34 Dreiern, sie bekommen dort die alten Fähigkeiten). Zurück zu 6.6: Commit `fe53708`, im Live-Artifact die Version `1798581713-5a62` (Spielstände laufen weiter, Türme bekommen dort die alten Werte). Zurück zu 6.5: Commit `21a990f`, im Live-Artifact die Version `1798580494-6ee3` (Partien, die in 6.6 auf einer der sechs neuen Karten begonnen wurden, laufen dort nicht richtig). Zurück zu 6.4: Commit `f15afd5`, im Live-Artifact die Version `1798580176-fb4a` (Partien aus 6.5 laufen dort mit der alten Schwierigkeit weiter). Zurück zu 6.3.5: Commit `4402a52`, im Live-Artifact die Version `1798578930-d70e` (Partien mit einem der 17 neuen Türme laufen dort nicht richtig). Zurück zu 6.3.4: Commit `d7e4e6d`, im Live-Artifact die Version `1798578182-279e` (Spielregeln und Spielstände sind gleich). Zurück zu 6.3.3: Commit `dadb6cc`, im Live-Artifact die Version `1798542048-96d0` (Spielregeln und Spielstände sind gleich). Zurück zu 6.3: Commit `3e0027e`, im Live-Artifact die Version `1798465219-3f77` (Spielregeln und Spielstände sind gleich). Zurück zu 6.1: Commit `3e75b1e`, im Live-Artifact die Version `1798303202-06fb` (Partien, die in 6.3 begonnen oder weitergespielt wurden, laufen dort nicht richtig). Zurück zur Fassung vor den neuen Tooltips: Commit `bccdedc`, im Live-Artifact die Version `1798301842-216c`. Zurück zu 6.0: Commit `1d845d6` (Branch `claude/wonderful-shannon-07d1u5`), im Live-Artifact die Version `1798292576-5c45`.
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
- Mechaniken: `node sim/unit56.js`, `node sim/unit57.js`, `node sim/unit60.js`, `node sim/unit61.js`, `node sim/unit62.js`, `node sim/unit63.js`, `node sim/unit64.js` (Zielwahl), `node sim/unit65.js` (freie Elementwahl und neue Zweier), `node sim/unit66.js` (Doppelwellen, Boss-Paare, zäheres Veteran) `node sim/unit68.js` (Angriffe der Elemente), `node sim/unit69.js` (Dreier), `node sim/save8.js` (Speichern mitten in der Welle und Rechenzeit mit jedem Dreier) und `node sim/unitbig.js` (große Türme), am Ende muss `bad []` stehen
- Balance: `node sim/bot12.js aim <Partien je Karte> n 0 out/a.json <Governor-Ziffern, z. B. 05> 8`, dann `node sim/rep2.js out/a.json`. `ASC=4` davor setzt die Aufstiegsstufe. Zielwert Normal: rund 70 % Siege
- Zweier vergleichen: `node sim/unit65.js mess [Name]` (Schaden allein und mit Nachbarn, grob). `FREE=1` vor dem Bot lässt ihn die Schulen frei wählen, `FREE=1 PAIR="Old Dam"` lässt ihn einen bestimmten Zweier bauen
- Balance schneller (4 Prozesse): `MODES="aim naiveaim" GOVS="5 8" sh sim/par.sh <Partien je Karte> <vet|n> game <Name>`. `aim` baut gezielt, `naiveaim` mischt alle Türme gleichmäßig, `spamaim` baut nur eine Sorte. Der gezielte Bot ist seit 6.1 klüger (zählt gleiche Auren nicht doppelt, schätzt Hallentürme richtig ein, baut vielfältiger). Seine Werte sind mit älteren nicht vergleichbar: 6.0 kommt mit ihm auf 72 statt 56 %
- Dreier alt gegen neu vergleichen (`alt/` nötig, vier Prozesse, rund 1 min): `PART=0 node sim/tri8.js` bis `PART=3`. Bilder: `node sim/m69.cjs <Ausgabe>` (Tafel aller Dreier), `node sim/s69.cjs <Ausgabe> "<Turm>" …` (im Kampf, höchstens drei Türme je Aufruf, sonst dauert es lange)
- Alte Spielstände: vorherige Fassung von `game/` nach `alt/` kopieren, dann `node sim/mig.js alt`
- Touch-Bedienung (Server muss laufen, rund 15 s): `node sim/touch.mjs`, am Ende muss `bad []` stehen
- Ascension (Server muss laufen, wenige Sekunden): `node sim/climb.mjs`, am Ende muss `bad []` stehen
- Schaden je Gold und Grundturm aus Bot-Partien: `node sim/share.js out/a-*.json`. Angriffe der Grundtürme im Bild: `node sim/s68.cjs <Ausgabe> <Governor-Nummer> "<Turm>" …`
- Bilder (Python mit Playwright, Server muss laufen): `python3 sim/look.py`, `sim/ui56.py`, `sim/s57.py <Szenen.json>`, `sim/s61.py <Governor> <Halle 0|1> <fx6> <Ausgabe>` (Klassenregeln Storm, Wind, Arcane), `sim/s62.py <Governor-Nummer>` (2 Vaelkor, 3 Ilyne, 10 Maris: Türme und Kampf), `sim/s65.py <Ausgabe> "<Turm>" …` (neue Zweier im Kampf). `sim/zoo.py` braucht `sim/zoo.html` als Kopie in `game/`, danach wieder löschen. Ausgabe in `out/`
- `sim/unit.js`, `s54.py`, `s55.py` sind ältere Prüfungen und können nicht mehr passen

## Aufbau
- `game/game.js`: alle Regeln, läuft auch ohne Browser (`Rune`). Wichtig: roster, natures (Schuleigenschaften), masteries (Stufe III), hybrids, triples mit rite(), ultimateStats mit reign(), ways (Wege), strikes, shape() (baut einen Turm aus Bauplan, Meisterschaft und Weg)
- Oberfläche: `words.js` (Fachwörter), `ui.js`, `control.js`, `deck.js`, `hud.js`, `depth.js`, `core.css`
- Grafik (three.js): `gfx`, `surface`, `scene`, `towers`, `foes`, `fx`, `world` (`.mjs`)
- `game/models.mjs`: gepackte 3D-Modelle, nie von Hand ändern und nicht ganz einlesen (14 MB)
- `sculpt/`: Python-Quellen der Modelle (numpy, scipy, scikit-image, fast-simplification). Einzelnes Modell: `python3 sculpt/run.py <Modul> <Nr>`, dann `python3 sculpt/packadd.py <Name>`. `pack.py` nur verwenden, wenn alle Modelle in `out/` liegen, sonst gehen die anderen verloren
- `tex/make.py`: Oberflächentexturen
- Nach Änderungen die Versionsnummer `?v=` in `index.html` und `control.js` erhöhen, sonst lädt der Browser alte Dateien

## Live-Artifact aktualisieren
- Kleine Änderungen über `edit_version` je Datei (`index.html` zuletzt), danach die Prüfsummen aus `list_files` mit `sha256sum` vergleichen
- Immer dasselbe Artifact, nur geänderte Dateien ersetzen. Die Ordner `v2/`, `v44/`, `classic/` im Artifact sind alte spielbare Fassungen und bleiben unverändert
- Vorher prüfen, ob dort inzwischen eine neuere Version liegt. Eingeladene Gäste sehen neue Versionen ebenfalls

## Entscheidungen des Nutzers
- 31.12.2026: Schließen im Holz-Menü führt einen Schritt zurück, nicht ganz hinaus. Ein Klick auf einen gesperrten Turm öffnet gleich die passende Stelle. Fachwörter wie „burns ground“ müssen anklickbar sein und Schaden und Dauer nennen
- 31.12.2026: Texte sollen kürzer sein und weniger nach KI aussehen, Upgrades sagen, was sie bewirken, das Turmmenü trennt Schaden und Support und zeigt weiter, was der Turm trifft. Gift samt Schaden grün, andere Effekte in der Elementfarbe. Vorschlag für Holz-Menü, Startbildschirm und Übersicht: https://claude.ai/artifact/4SHVmCPKvCcwCSH9SVJJVS. Er hat gewählt: Turmmenü live, danach den Rest bauen und zeigen
- 30.12.2026: jedes Element braucht eine deutliche eigene Identität (Fire durchdringt mit kurzer Reichweite, Storm springt und würfelt, Wind schnell und gut gegen Flieger, Stone langsam mit Fläche und Betäubung), Venom, Frost und Light sollen selbst töten können. 3er sind ihm zu ähnlich zu den 2ern. Vorschlag für alle 12 Elemente und 16 neue 3er-Fähigkeiten freigegeben („ja mach das so wie im vorschlag“): https://claude.ai/artifact/CghGpio1u8CDWh611BiBD6. Zuerst die Elemente, dann die 3er
- 29.12.2026: alle Karten außer den ganz einfachen interessanter machen. Er hat „Alle sechs“ gewählt. Lava-Ausbrüche an der Kreuzung und Glatteis gefielen ihm nicht. Im Labyrinth sollen Gepanzerte und Bosse den langen Weg nehmen
- 29.12.2026: Spiel ist ihm zu leicht (Veteran, Ascension 1, gewinnt meist mit 20 bis 25 Leben). Gewählt: „Zähere Gegner und neue Regeln“, nur auf Veteran
- 29.12.2026: alle 17 übrigen Zweier wie vorgeschlagen gebaut („Alle 17 so bauen“). Live erst, wenn er sie in der Vorschau gesehen hat
- 29.12.2026: das lange Menü der Elemente soll eine Auswahl mit Symbolen sein, erst ein Klick öffnet die Einzelheiten
- 28.12.2026: größere Karten und 50 Wellen, weil ihm 40 Wellen zu schnell vergehen. Er spielt immer mit Tempo 5×
- Überlegtes Bauen muss besser abschneiden als wahlloses Mischen
- Triple-Türme sollen stark bleiben, aber früher kommen
- Er spielt immer Veteran. Balance daher dort beurteilen (`vet` statt `n` beim Bot), Normal nur gegenprüfen. Zielwert Veteran rund 60 % Bot-Siege mit dem alten Bot. Mit dem klügeren Bot entspricht dem rund 72 % (so schwer wie 6.0)
- Grafik hat Vorrang, realistisch und düster mit kräftigen Zauberfarben
- Upgrades, die nur Schaden bringen, und teurere Türme, die nur stärkere Mischungen sind, findet er langweilig
- Jede Schule hat eine Stärke und einen Preis. Fire und Stone treffen keine Flieger, Flieger kommen erst ab Welle 10, Hybride sind frei von diesen Schwächen
- Den Dragon Shrine findet er besonders gelungen
- Abgelehnt: steuerbarer Held, Koop als Schwerpunkt, gegnerischer Feldherr, Schwur oder Bund für ein oder zwei Schulen, Beutestücke für Türme, Türme mit Geschichte, sich verändernde Karten, tägliche Herausforderung, Weiterspielen nach dem Sieg, 60 Wellen

- 6.0: mehr strategische Tiefe und unterschiedliche Spielweise je Klasse, aber keine neuen Knöpfe und kein Drücken im richtigen Moment. Die Türme tragen die Regeln selbst
- 6.0: Klassenregeln geben nur Boni, keine Strafen, mit kleinen Schwellen
- Nichts geht live, bevor er es gesehen hat
- Die übrigen neun Klassen sollen in einem Projekt mit Threads entstehen, gestartet aus einem normalen Chat mit Starttext

- 6.1: Torvak bekommt Überspannung (nicht Stromkreis mit Leitungen), Zephyra Auftrieb, Selyra Déjà-vu. Alle Stufe-II- und Stufe-III-Ideen dazu hat er freigegeben
- 6.1: Aldren (Kreuzfeuer), Aurelia (Lichtstrahlen) und Morvane (verfluchter Boden) hat er am 26.12.2026 freigegeben. Er hat Claude erlaubt, PRs selbst nach `main` zusammenzuführen, live geht trotzdem nichts ohne ihn
- 6.1: Vaelkor bekommt Glutstraße, Ilyne Durchfrieren, Maris Strömung („Alle drei so bauen“)
- Pull Requests dürfen die Threads selbst zusammenführen. Live geht weiterhin nichts, bevor er es gesehen hat

- 6.2, am 28.12.2026: jedes Element soll mit jedem verbindbar sein. 3er nur für manche Elemente, damit es nicht zu viel wird, also bleiben es die 34 vorhandenen. Die 23 neuen Zweier und die freie Elementwahl für alle Klassen hat er freigegeben

## Stand
- 6.10.1, Turmtexte (auf Robins Wunsch „Ja, live stellen“ seit 31.12.2026 live, gilt auch für laufende Partien): nach dem ersten Schuss stand bei 173 von 196 Türmen „sends a boulder 1 tiles up the road“, weil der Würfelwurf des Turms (`t.roll`) so hieß wie die Eigenschaft der Avalanche. Der Wurf heißt jetzt `dice6`. Ebenso überschrieb der Schusszähler `t.n` die Zahl der Ziele, sie heißt jetzt `prey6`. Namen in `lasting` dürfen nie Eigenschaften im Bauplan sein, `sim/unit68.js` prüft das und dass Texte nach dem Kampf gleich bleiben
  - Damit ändert sich auch das Spiel, wie es die Texte immer sagten: Avalanche rollt 8 Felder statt 1. Sun Beacon, Hexing Prism, Time Gate und Scales of Fate treffen immer ihre feste Zahl, vorher 1 beim ersten Mal und mit jedem Einsatz der Welle einen mehr
  - Kleiner: leerer Satz beim Mine Layer, Wyrm Nest III (Gift je Ziel ein Drittel), Deathfrost Maw (zählt nur Bodentruppen), „Eight arms“ statt „Ten arms“
  - Balance auf Veteran, simuliert, gezielt, `FREE=1`, nur Selyra, Aurelia, Bramm, Jinhai (128 Partien, rund ±9): 57 %, mit 6.10 59 %, kein messbarer Unterschied
- 6.10, Holz-Menü mit Seiten und erklärte Fachwörter (auf Robins Wunsch „Ja, live stellen“ seit 31.12.2026 live). Am Spielablauf ändert sich nichts
  - Jede Kachel im Holz-Menü öffnet eine eigene Seite (`page70` ist der Weg dorthin, `from70` der Ort außerhalb, `backWood` geht zurück, auch über das X und Esc). Nach dem Kauf geht es ebenfalls einen Schritt zurück
  - Gesperrter Turm in der Leiste oder in der Info: `woodFor` nennt die Seite, die ihn öffnet, `openWood` öffnet sie. Dreier haben eine Seite mit den fehlenden Schritten
  - Fachwörter: `game/words.js` (Farben, `explain70` mit den Zahlen des Turms). Gepunktet unterstrichen heißt antippbar, die Blase kommt aus `hud.js`. Feste Zeiten in `explain70` bei Wertänderungen von Hand nachziehen, Schwellen kommen aus `Rune.limits`
  - Prüfung (Server muss laufen, unter 1 min): `node sim/wood.mjs [Bilderordner]`, am Ende `bad []`. Mit `LIST=1` alle Erklärungen. Auf einem echten iPhone nicht geprüft
- 6.9.1, Rest entschlackt (auf Robins Wunsch „Ja, live stellen“ seit 31.12.2026 live). Am Spielablauf ändert sich nichts
  - Upgrade-Anzeige: Was eine Stufe verbessert, steht jetzt auch vorher beim Turm (Boulder Thrower „Stuns for 0.5 s“, `usual` in `describe`). „for 60%“ heißt „for 60% damage“, das ergänzt `describe` selbst. Schulregeln stehen im Turmfenster ganz unten
  - Holz-Menü: Schule in vier Zeilen, Regel und Strike eingeklappt (`more69`), Triples nur noch im eigenen Abschnitt
  - Startbildschirm: Stärke, Schwäche, Zauber, der Rest eingeklappt. Links zu 4.4, 2.0 und 0.8 sind weg, die Ordner bleiben
  - Übersicht und Wellen: Ratschläge, doppelte Zeile und Kills sind weg, „Armor & enemies“ ist zu
- 6.9, Texte und Turmmenü entschlackt (seit 31.12.2026 live). Am Spielablauf ändert sich nichts
  - Turmkarten zeigen oben „Damage“, „Support“ oder beides (`roleOf` in `game/game.js`, Liste `helpsToo`), darunter klein, was der Turm trifft (`hitsText`)
  - Turmfenster: Wirkung von Stufe II und III steht einzeln da, auch nach dem Kauf (`layers`, `layered`). Die Schulregel ist eingeklappt, Schildchen und „Fully upgraded“ sind weg
  - Farben: nur Effektwort und zugehörige Zahl in der Farbe des Elements (`words69`, `ink69`, `tint` in `game/ui.js`), alles andere bleibt neutral. Neue Texte in denselben Wörtern schreiben, dann färben sie sich von selbst
  - Turmtexte gekürzt, im Schnitt 26 statt 31 Wörter. „(+1/level)“ steht für den Zuwachs je Stufe
  - Karten nach Welle 10, 20, 30 sind einzeln verständlich, darüber steht der bisherige Weg. Wellen-Ansage am Handy: nur der Name, 1,5 s
- 6.8, eigenständige Dreier (Paket 2, auf Robins Wunsch „Ok kann live“ seit 31.12.2026 live). Gilt auch für laufende Partien
  - 16 neue Fähigkeiten laut Vorschlag, die Schlüssel stehen in `triples`: Rail Oracle `surplus`, Plasma Heart `plasma`, Steam Tempest `weather`, Archangel Battery `angel`, Burning Mire `tarry`, Bog Glacier `keep8`, Plague Winter `contact`, Deathfrost Maw `maw`, Toxic Blizzard `snow`, Ember Cyclone `whisk`, Meteor Throne `doom`, Soul Reactor `souls8`, Plague Mortar `gates`, Twilight Judge `dusk`, Sky Temple `aloft`, Thunder Forge `forge`. Texte in `riteText`, Regeln in `triples8`, `bend`, `blow8`, `travel8`, `dead8`
  - Die übrigen 18 behalten ihre Fähigkeit. 15 davon haben einen eigenen Angriff (z. B. World Cannon `skips`, Star Caller `stars`, Hellgate `hellchain`). Dawnfrost Bastion (Ritter), Phoenix of Ash (Phönix) und Bell of Martyrs (Glockenschlag) hatten schon einen, die Glocke hat nur einen neuen Effekt
  - 17 neue Modelle in `sculpt/triples.py` (16 Dreier und `ownAngel`), damit haben alle 34 ein eigenes. Effekte in `game/fx.mjs` (`triples68`, `FX6`, `CIRCLE`)
  - Meteor Throne: der Meteor fällt, wenn der vorderste Gegner 60 % des Weges hinter sich hat. Näher an der Burg starben die Gegner meist vorher
  - Balance auf Veteran, simuliert, gezielt, `FREE=1`, beide mit demselben Bot: 6.8 51 % (384 Partien), 6.7.1 51 % (288), je rund ±5. Der Bot baut Dreier selten, je Turm höchstens 12 Stück. Im Einzelvergleich (`sim/tri8.js`, je 8 Wellen, grob) sind die Dreier im Schnitt gleich stark wie vorher, etwas schwächer Glacier Breaker III, Archangel Battery III und Steam Tempest. Normal ist nicht gemessen
  - Geprüft: alle Mechaniken, 24 alte Spielstände, Speichern mitten in der Welle mit jedem Dreier, Touch, Ascension, Farbfehler. Rechenzeit der Spiellogik mit 12 gleichen Dreiern höchstens 0,09 ms je Schritt. Nicht geprüft: Bildrate auf echter Grafikkarte bei 5×
- 6.7.1, Farbflecken (seit 30.12.2026 live): grelle gelbe oder grüne Flecken über Gegnern kamen von Farbwerten, die an den Kanten dünner Dreiecke weit aus dem gültigen Bereich liefen und die der Leuchteffekt aufblies. `game/surface.mjs` liest sie jetzt innerhalb des Dreiecks (`centroid`) und begrenzt sie, `game/gfx.mjs` begrenzt zusätzlich vor dem Leuchteffekt. Am Spielablauf ändert sich nichts. Prüfung (Server muss laufen, `WAVES=7,21`): `node sim/flash.cjs`, am Ende `bad []`. 6.6 zeigte dort Fehlfarben, 6.7.1 in 168 Bildern keine. Auf echter Grafikkarte nicht geprüft
- 6.7, Elemente mit eigener Identität (Paket 1, auf Robins Wunsch „Ja live“ seit 30.12.2026 live). Gilt auch für laufende Partien, weil Türme aus dem aktuellen Bauplan neu berechnet werden
  - Die Grundregel je Schule steht in `natures` (`shape` ändert die Grundtürme, Hybride, Triples und Ultimates nicht): Fire `flame`, `fan`, `jets` (`swath`), Storm `wild:4` (0 bis 300 %) und `leaps` (`leap6`), Wind Schüsse alle 0,5 s oder schneller mit `airX` 2, Stone betäubt mit jedem Treffer, Steel `notch` (Rüstung bricht je Treffer weiter), Frost `smash` (Gefrorene zerspringen, 15 % des Lebens, Bosse 2 %), Venom `rove` (wechselt das Ziel) und `ripe` (Gift wächst, halbe Wirkung auf Maschinen), Arcane `ramp`, Light `vsMark` 2, Shadow `cull` und `exec` 10 %, Water `hose` (`shove`), Jade `patina` (beginnt 25 % schwächer, wächst bis +80 %)
  - Ziel „weak“ ist die Grundeinstellung von Shadow. Gegner auf Veteran haben 33 statt 25 % mehr Leben (`STERN`), sonst wären die stärkeren Türme leichter (54 statt 45 % Siege)
  - Balance auf Veteran, simuliert, gezielt, `FREE=1`: 44 % (384 Partien, rund ±5), 6.6 mit demselben Bot 45 % (192). Danach nur noch Water und Arcane angehoben: Maris 50, Selyra 56 % (je 64). Übrige Klassen (je 32, rund ±17): Aldren 47, Vaelkor 47, Ilyne 50, Torvak 53, Neressa 63, Morvane 31, Aurelia 53, Bramm 34, Zephyra 31, Jinhai 69 %. Gemischt 32 % (192, noch mit dem niedrigeren Gegnerleben). Normal ist nicht gemessen
  - `mapWins` aus 1.152 Partien dreier fast gleicher Fassungen, davon zwei auf das neue Gegnerleben umgerechnet
  - Rechenzeit der Spiellogik mit 50 Türmen fast gleich, bei Fire rund 0,04 ms je Schritt mehr. Bildrate auf echter Grafikkarte bei 5× nicht geprüft
- 6.6, sechs neue Karten (auf Robins Wunsch seit 29.12.2026 live). Twin Gates und Westwatch sind unverändert
  - Serpent Pass: Serpentinen, Bodentruppen gehen in Kehren 30 % langsamer (`bends`, `pace`). Ember Gorge: Lavasee mit Straße hindurch, Bauen nur auf vier Inseln (`islands`). Thorn Spiral: Hecken, alle fünf besonderen Felder sind Runen. Twin Coil: Portale, eine Strecke darf springen (`jumps`), jede Stelle, die zwischen zwei Straßenfeldern rechnet, muss das beachten. Labyrinth: Gepanzerte und Bosse gehen `routes`, alle anderen `shortcut` (`shortWay`, eine Schleife weniger)
  - Fjordwatch: Langschiffe (`launch`, `shipsIn`) ab Welle 13 in jeder dritten Welle ohne Boss, jeder achte Gegner ist ein Schiff. Eigene Strecke `fjord`, nicht in `routes`. Drei Leben Verlust, wenn es ankommt, unempfindlich gegen Bremsen und Stoßen, Modell `ship` in `game/foes.mjs`
  - Gesperrte Felder stehen in `g.barred` (hedge, lava, water), Texte in `barriers`
  - Partien von vor 6.6 behalten ihre alte Karte (`g.land` 1, `oldMaps`). `setupMap(g,Karte,1)` baut die alte Fassung, das nutzen auch die älteren Mechanik-Prüfungen. Prüfung der neuen Karten: `node sim/unit67.js`, am Ende `bad []`
  - Gegnerdruck je Karte in `zone` (`basePressure`), neue und alte Karten getrennt. Fjordwatch hat dort den kleinsten Wert, weil der Fjord die besten Bauplätze zwischen den Straßen wegnimmt
  - Balance auf Veteran, gezielt, `FREE=1`, je 96 Partien, rund ±10 Punkte: Serpent Pass 50, Labyrinth 49, Twin Coil 46, Thorn Spiral 43, Ember Gorge 40, Fjordwatch 38 %. Normal ist nicht gemessen. Der Bot achtet nicht auf besondere Felder, Thorn Spiral ist für Menschen daher vermutlich leichter. `MAPS=46` vor dem Bot misst nur einzelne Karten
- 6.5, Veteran schwerer (auf Robins Wunsch „geh schon live damit“ seit 29.12.2026 live). Gilt nur für Partien, die ab 6.5 auf Veteran beginnen (`stern` am Spiel, `isStern`). Normal, Classic und laufende Partien sind unverändert
  - Gegnerleben (`STERN`, `sternness`): 25 % mehr, ansteigend bis Welle 26, dazu ein Anstieg um weitere 35 % von Welle 34 bis 50
  - Doppelwellen ab Welle 26 (`seconds`, `doubled`): jede Welle ohne Boss trägt eine zweite Eigenschaft. `not` schließt unpassende Paare aus, `spared` Eigenschaften, die die eigene Schule des Governors aushebeln (Arcane, Frost, Wind)
  - Boss-Paare in Welle 15 bis 45 (`pairsOf`), je Partie aus dem Seed ausgelost. Welle 5, 10 und 50 bleiben fest
  - Balance auf Veteran ohne Ascension, frei gewählte Schulen, simuliert: gezielt 41 % (768 Partien, vorher 69), gemischt 15 % (96, vor der Schonung einzelner Schulen, vorher 43). Mit den 17 neuen Zweiern aus 6.4: 39 % (192). Je Klasse (je 64, rund ±12 Punkte): Selyra 16, Aldren 30, Morvane 34, Zephyra und Maris 39, Torvak 39, Vaelkor 42, Ilyne 45, Neressa und Aurelia 47, Bramm 53, Jinhai 59 %. Karten stehen in `mapWins` (je 96, rund ±10), Grenzen in `mapLevels` jetzt 45 und 37
  - Die neuen Regeln allein änderten nichts messbar (68 %, 96 Partien), schwerer macht das höhere Leben
- 6.4, die letzten 17 Zweier (auf Robins Wunsch seit 29.12.2026 live): damit sind alle 66 Paare da. `hybrids` ab Position 49, Regeln in `pairs64`, `echo64`, `tear`, `unseal`, `pop`, Modelle in `sculpt/pairs2.py` (`ownPagodaStorey` ist das Stockwerk der Rising Pagoda), Effekte in `game/fx.mjs` (`FX6`, `pairs62`) und `game/towers.mjs` (`EXTRA`)
  - Geprüft: alle Mechaniken, 24 alte Spielstände aus 6.3.5, Speichern mitten in der Welle mit jedem der 17, Kampfbilder. Nicht geprüft: Bildrate auf echter Grafikkarte bei 5×
  - Balance auf Veteran, simuliert, frei gewählte Schulen, gezielt: 73 % (96 Partien, rund ±9), wie vorher. In freien Partien baut der Bot sie selten. Mit `PAIR="<Turm>"` (Bot baut diesen Zweier gern, nur die beiden passenden Klassen) 67 % (272 Partien). Je Turm nur 16 Partien, also kaum aussagekräftig: Phantom Garrison 5 Siege (nur in 8 Partien gebaut), Rising Pagoda 8, Old Dam 14
- 6.3.6, Bauplätze sichtbar (seit 29.12.2026 mit 6.4 live): auf Twin Gates lag die Rune am rechten Rand (16/6) am Handy unter den drei Knöpfen (Wood, Overview, Einstellungen), sobald der Browser weniger als 740 Pixel Höhe ließ. Jetzt stehen die Knöpfe schon ab 640 Pixel in einer Zeile über der Karte, darunter rückt die Karte nach links (`measure` in `game/hud.js`). In der 2D-Ansicht fehlten alle besonderen Felder, sie zeigen jetzt dieselben Zeichen wie die Vorschau (`paintRoutes` in `game/control.js`). Am Spielablauf ändert sich nichts. Geprüft auf 390 × 664, 375 × 553, 412 × 839 und am Computer
- 6.3.5, Governor-Bilder (auf Robins Wunsch seit 29.12.2026 live): die zehn älteren Bilder hatten nur 313 × 313 Pixel, Maris und Jinhai 627 × 627. Sie sind auf Robins Wunsch per KI hochgerechnet (Real-ESRGAN, Modell `realesrgan-x4plus` aus dem PyPI-Paket `realesrgan-ncnn-py`, danach auf 627 verkleinert) und liegen in `game/portraits3.webp` (5 × 2 Bilder). `portraits.webp` bleibt für die Gegner in der 2D-Ansicht. Am Spielablauf ändert sich nichts.
- 6.3.4, Ascension (auf Robins Wunsch seit 29.12.2026 live): nach einem Sieg blieb die Auswahl auf der alten Stufe stehen, nach „Continue“ sprang sie auf 0. Ohne Klick auf „+“ spielte man wieder die alte Stufe, und der Sieg öffnete nichts. Jetzt springt die Auswahl nach einem Sieg auf die neue Stufe (`unlockAscent`), „Continue“ übernimmt die Stufe der Partie (beides `game/control.js`). Die Stufen gelten weiter je Governor, Endless öffnet keine. Für Siege unterhalb der höchsten offenen Stufe gibt es nichts nachzutragen, sie sind nirgends gespeichert
- 6.3.3 (6.3.1 bis 6.3.3 zusammen) ist auf Robins Wunsch („ok live“) seit 29.12.2026 live, gleicher Link. Geprüft: alle Mechaniken, 24 alte Spielstände aus 6.3, Touch-Bedienung, Prüfsummen der Live-Dateien
- 6.3.3, Handy-Bedienung (29.12.2026): Karte ließ sich manchmal nicht zoomen, verschieben oder antippen. Drei Ursachen in `game/world.mjs` und `game/hud.css` behoben, alle im simulierten Handy (Chromium) nachgestellt. Robin hat am 29.12.2026 bestätigt, dass es funktioniert
  - Meldet das Handy das Loslassen eines Fingers nicht, blieb er in `fingers` stehen. `release` räumt jetzt auf, sobald kein Finger mehr aufliegt oder ein erster neu dazukommt
  - Nach dem Zoomen verschiebt der verbleibende Finger die Karte weiter
  - Zoomen auf den Leisten vergrößerte die ganze Seite, und über der Karte ging das nicht zurück. Im Spiel ist der Seitenzoom daher aus (`touch-action` an `body.playing`)
- 6.3.2, Holz-Auswahl kompakt (29.12.2026): Schulen, Hallen, Ultimate, Champion und Terrain stehen als Kacheln mit Symbol, die Einzelheiten öffnen sich per Klick, immer nur eine. Triples sind eingeklappt, die am nächsten erreichbaren stehen zuerst. Kacheln baut `tile64` in `game/ui.js`, die Symbole stehen in `schoolIcon` (vorher `strikeIcon` in `depth.js`) und `wishIcon`. Am Spielablauf ändert sich nichts
- 6.3.1, Strahlen und Blitze (29.12.2026): seit den größeren Karten lagen alle Strahlen, Blitze, Lichtstrahlen und Leuchtspuren 2 Felder zu weit rechts und 1 Feld zu weit unten. `ribbon` in `game/gfx.mjs` und die Verästelungen in `game/fx.mjs` rechneten noch mit der alten Kartenmitte 6/4 statt 8/5. Nur Anzeige, Schaden und Zielwahl waren immer richtig. Prüfbild: `node sim/s66.cjs <Ausgabe> <Governor-Nummer> "<Turm>" …`
- 6.3 ist auf Robins Wunsch („stells gleich live“) seit 28.12.2026 live, gleicher Link. Geprüft: 24 alte Spielstände aus 6.1, alle Mechaniken, Prüfsummen der Live-Dateien
- 6.3, größere Karten: Brett 17×11 statt 13×9 (`COLS`, `ROWS`, `MID` in `game/game.js`, außen `Rune.cols`, `Rune.rows`), 50 statt 40 Wellen (`LAST`, je Partie `lastWave(g)`). Classic behält seine 40 Wellen
  - Turmschlüssel sind `x+COLS*y`, nie mehr `x+13*y`. Die Mitte der 3D-Szene liegt bei 8/5. `fx.mjs`, `gfx.mjs`, `world.mjs` und `scene.mjs` enthalten die Maße als feste Zahlen
  - Wer eine Bosswelle führt, steht in `bossPlan` (`bossesAt`, `bossName`, `bossNo`). Welle 40 bringt Frost King und Stormbringer, 45 Broodmother und Worldbreaker, 50 den Nameless. Immer `bossNo` verwenden, nicht aus der Welle rechnen
  - Alte Spielstände wandern mit (`widen`): jede alte Spalte und Reihe hat einen Platz auf dem neuen Brett. Eine alte Partie geht danach bis Welle 50
  - Gegnerleben: 7 % weniger ab Welle 12, Wellen 41 bis 50 steigen um rund 11 % je Welle (`finale`). Serpent Pass, Fjordwatch und Labyrinth leichter (`zone` in `basePressure`)
  - Klassen angeglichen: Storm macht 10 % weniger Schaden, Frost 5 statt 10 % weniger, Shadow hat keinen Schadensabzug mehr
  - Balance auf Veteran mit frei gewählten Schulen (`FREE=1`), simuliert: gezielt 69 % (768 Partien), gemischt 43 % (192), Normal gezielt 97 % (96). Je Klasse gezielt (je 64, rund ±12 Punkte): Morvane 48, Neressa 59, Vaelkor 61, Aldren 67, Maris 67, Jinhai 70, Bramm 72, Aurelia 73, Ilyne 75, Zephyra 77, Selyra 78, Torvak 84 %. Morvane danach ohne Schadensabzug 58 % (64)
  - Karten (je 96, rund ±9): Labyrinth 64, Twin Coil 66, Twin Gates 67, Fjordwatch 69, Westwatch, Serpent Pass und Thorn Spiral 72, Ember Gorge 75 %. Sie liegen so nah beisammen, dass die Einstufung Easier oder Harder kaum gesichert ist. Grenzen in `mapLevels` jetzt 74 und 67
  - Reine Kampfzeit rund 59 min bei 1×, 12 min bei 5× (vorher 41 und 8). Rechenzeit der Spiellogik bei 5× mit 50 Türmen wie vorher
- 6.2, freie Elementwahl: jede Klasse lernt drei beliebige Schulen, für die es einen Zweier mit der eigenen gibt (`schoolsOf`, `mostSchools`). Die drei alten Partner stehen zuerst, alte Spielstände laufen weiter. Die Holz-Auswahl nennt je Schule die 3er, die damit noch erreichbar sind
- 6.2, 23 neue Zweier (`hybrids` ab Position 27), jeder mit eigener Mechanik, eigenem Modell (`sculpt/pairs.py`), Geschoss und Effekt. Damit gibt es 49 von 66 Paaren, und jede Klasse kann jeden 3er bauen, in dem ihr Element steckt
- 6.2: 23 Türme aus Fire, Frost und Water samt Mischungen (Brazier bis Leviathan) zeigen wieder ihre eigenen Geschosse. Die Einträge standen in `game/fx.mjs` in `RAY` statt in `SHOT`
- 6.2, Balance nur grob geprüft, auf Veteran mit frei gewählten Schulen (`FREE=1`, 288 Partien, davon 192 vor den letzten kleinen Anpassungen): gezielt 74 %, so wie 6.1. Der Bot baute 13 der 23 neuen Türme in diesen Partien nicht oder nicht bis zum Ende, sie sind nur einzeln über `mess` verglichen. `mapWins` ist seit 6.3 nachgezogen
- 6.1, Zielwahl: auf der Grundeinstellung (First, bei Türmen über die ganze Karte Strongest) gelten die eigenen Vorlieben eines Turms wieder, auch nach dem Zurückstellen und in alten Spielständen. Andere Einstellungen setzen sie weiter außer Kraft
- 6.1, Tooltip-Texte (live seit 26.12.2026): alle Texte mit dem Code verglichen, falsche berichtigt, lange gekürzt, fehlende ergänzt. Am Spielablauf ändert sich nichts (12 Governors mit je 3 Wellen, alt und neu gleich)
  - `describe` in `game/game.js` erzeugt die Turmtexte aus den Werten der aktuellen Stufe, `riteText` die der Triples. `usualOf` nennt, was für die ganze Schule gilt und nicht bei jedem Turm steht, `schoolRules` die Klassenregel. `learned` nennt bei Stufe II und III nur, was sich ändert. Feste Texte in `adepts`, `masteries`, `ways`, `strikes` bei Wertänderungen von Hand nachziehen
  - Tooltips der Oberfläche: `data-tip="…"` am Element, in JS über `tip62(Titel, Text)`. Kein `title` verwenden. Am Handy gibt es kein Überfahren, Wichtiges muss dort auch ohne Tooltip stehen
- 6.1 ist auf Robins Wunsch seit 26.12.2026 live, gleicher Link. Geprüft: alle Mechaniken, 24 alte Spielstände aus 6.0, Start im Browser ohne Fehler
- 6.1, Kartenwahl: unter der Karte steht Easier, Average oder Harder im Vergleich zu den anderen Karten. Die Stufen folgen aus `mapWins` in `game/game.js` (simulierte Siege auf Veteran, Reihenfolge wie `regions`), Grenzen in `mapLevels`. Nach neuen Messungen nur `mapWins` anpassen. Je Karte 96 Partien, rund ±9 Punkte, daher sind Karten nahe an einer Grenze unsicher eingestuft
- 6.1, große Türme: Hybride, Triples und Ultimates zahlen keinen Aufschlag ab 12 Türmen (`surcharge`). Ein Triple braucht drei Schulen und zwei beliebige Hallen, also 4 statt 5 Wood. Zielverlauf: Hybrid um Welle 11 bis 13, Triple um 16 bis 20, Ultimate ab etwa 26
- 6.1, Thorn Spiral: Gegner sind dort 12 statt 22 % schneller
- 6.1, Schwierigkeit: Gegner auf Veteran haben mehr Leben, ansteigend bis +35 % ab Welle 20 (`mettle`). Normal ist davon nicht betroffen, von den angeglichenen Klassenwerten schon
- 6.1, Klassen angeglichen: schwächer Selyra (beide Wege, Astral Focus, Déjà-vu 8 % je Feld bis 32 %), Aurelia (beide Wege, Morning Star), Maris (beide Wege), Light allgemein (Markierung 25 statt 30 %, Guardian Shrine 15 %, Strahlen, Dawn Lance, Lightkeeper). Stärker Vaelkor (Fire 40 statt 25 % mehr Schaden, Ausbruch ab Hitze 7, beide Wege) und Shadow (8 statt 15 % Abzug, Geist ab 85 Toden, sonst käme er bei den zäheren Gegnern kaum noch vor)
- Balance 6.1 auf Veteran, simuliert (gezielt 768 Partien, gemischt 384): gezielt 74 %, gemischt 47 %. Gezielt je Klasse (je 64, rund ±11 Punkte): Morvane 66, Bramm 67, Jinhai 70, Vaelkor 72, Zephyra 72, Aldren 73, Selyra 73, Torvak 73, Maris 75, Neressa 77, Aurelia 77 (96 Partien nach letzter Anpassung), Ilyne 78 %. Karten (je 96, rund ±9): Ember Gorge 61, Thorn Spiral 65, Serpent Pass 71, Fjordwatch 72, Twin Coil 76, Labyrinth 78, Twin Gates 82, Westwatch 84 %. Normal gezielt 95 % (96)
- Der Bot baut jetzt ab Welle 6 genug Türme gegen Flieger. Bramm verlor vorher fast nur an Flieger, weil der Bot sie vergaß, nicht weil die Klasse zu schwach wäre
- 6.1 (über PR 2 in `main`): Klassenregeln für Aldren (Steel), Aurelia (Light), Morvane (Shadow), sieben Stufe-II-Fähigkeiten je Schule, neue Meisterschaften (Anchor chain, Shot down, Awe, Harvest of souls), 21 neue Modelle (`sculpt/schools.py`) mit eigenen Geschossen und Einschlägen
  - Steel, Kreuzfeuer (`crossfire`): Treffer von gegenüberliegenden Seiten reißen die Rüstung auf, von drei Seiten rundum ist der Gegner umzingelt und bleibt 0,8 s stehen, danach 6 s Pause je Gegner. Grundschaden dafür 8 % niedriger
  - Light, Lichtstrahlen (`shine`, `burn6`): Zwei Light-Türme in Reihe, Spalte oder Diagonale bis 4 Felder verbindet ein Strahl über die Straße, der markiert und brennt. Kreuzung brennt dreifach. Die Diagonale kam dazu, weil sich gerade Strahlen auf 7 von 8 Karten nie kreuzen könnten
  - Shadow, verfluchter Boden (`bury`, `haunt`): Tode in Reichweite zählen je Straßenfeld für die ganze Partie, Schwellen 12, 42, 85 (`curseAt`): bremst, Hände halten fest, ein Geist je Welle. Grundschaden dafür 8 % niedriger
- Balance dieser drei auf Veteran, simuliert, vor dem Zusammenführen mit Storm, Wind und Arcane, gezielt / gemischt (je 96 Partien, rund ±10 Punkte): Aldren 68 / 66, Aurelia 71 / 72, Morvane 78 / 60 %. Vorher auf 6.0: 60 / 68, 53 / 61, 42 / 65 %
- 6.1 (über PR 1 in `main`): Klassenregeln für Torvak (Storm), Zephyra (Wind), Selyra (Arcane), Stufe-II-Fähigkeiten für alle ihre Türme, 21 neue Modelle (`sculpt/skies.py`), eigene Geschosse und Einschläge. Hybride und Ultimates behalten ihre alten Modelle
  - Storm, Überspannung: Storm-Treffer laden den Gegner, bei 5 Ladungen (`voltsAt`) entlädt er sich auf seine Nachbarn
  - Wind, Auftrieb: Treffer von drei verschiedenen Wind-Türmen heben einen Gegner hoch, beim Aufprall gibt es Schaden im Umkreis. Solange er schwebt, treffen ihn alle Türme. Es zählen einzelne Türme, nicht Sorten
  - Arcane, Déjà-vu: Arcane-Treffer hinterlassen Runen. Bei 10 (`runesAt`) springt der Gegner zurück und nimmt auf dem schon gegangenen Weg mehr Schaden (8 % je Feld, höchstens 32 %)
  - Overload (Capacitor) behält seine Ladung von Schuss zu Schuss, weil er sonst fast nie voll wurde
- Balance 6.1 auf Veteran, simuliert, gezielt / gemischt (je 64 Partien, rund ±12 Punkte): Selyra 50 / 84, Torvak 58 / 89, Zephyra 77 / 63 %. Zusammen rund 67, 73 und 70 %, also über dem Ziel von 60 %. Schwächere Werte änderten nichts messbar
- Normal 6.1, gezielt, mit leicht schwächeren Werten als jetzt (je 32): Selyra 53, Torvak 53, Zephyra 88 %
- 6.1: Klassenregeln für Vaelkor (Fire), Ilyne (Frost), Maris (Water), Stufe-II-Fähigkeiten für alle ihre Türme, 21 neue Modelle (`sculpt/crowns2.py`), eigene Geschosse und Einschläge
  - Fire, Glutstraße: jeder Angriff heizt die Straße unter den Opfern. Ab Hitze 4 (`burnAt`) brennt sie, ab 7 (`eruptAt`) bricht sie aus, wenn zwei verschiedene Fire-Türme geheizt haben. Flieger bleiben Vaelkors Schwäche
  - Frost, Durchfrieren: 5 Kälte (`coldAt`, Champions 7) frieren einen Gegner kurz ein und geben Kälte an Nachbarn weiter. Bosse werden nur gebremst
  - Water, Strömung: wo zwei Water-Türme dieselbe Straße erreichen, bremst eine Strömung nasse Bodentruppen (`drift`), ab drei zieht alle 10 s (`whirlEvery`) ein Strudel sie zusammen und zurück
  - Phoenix Roost, Whiteout (Hail Dome) und Monsoon (Rainmaker) arbeiten anders als in 6.0. Grundwerte von Fire, Frost und Water sind unverändert
- Balance auf Veteran, simuliert, Stand mit sechs neuen Klassen, gezielt / gemischt (je 48 Partien, zusammen rund ±10 Punkte): Vaelkor 44 / 69, Ilyne 88 / 75, Maris 90 / 85 %, zusammen 56, 81 und 88 %. Vor dem Zusammenführen (je 64): 39 / 59, 80 / 72, 83 / 70 %. Etwas niedrigere Grundwerte bei Frost und Water änderten nichts messbar, bei Maris zählen vor allem die Stufe-II-Fähigkeiten (ohne sie 65 %, 128 Partien). Normal ist nicht gemessen
- 6.0, erstes Paket: Klassenregeln für Bramm (Stone), Neressa (Venom), Jinhai (Jade). Die anderen neun sind noch auf dem Stand von 5.9
  - Stone, Bastion: Stone-Türme, die sich berühren (auch über Eck). Ab 2 löst eine Betäubung eine Salve aus, ab 3 entsteht eine Barrikade auf der Straße, mit 4 eine stärkere
  - Venom, Reaktionen: Gift + Sporen wurzelt fest, Sporen + Säure macht eine Giftwolke, Säure + Gift löst 5 s die Rüstung auf. Danach 3,5 s Pause je Gegner
  - Jade, Erwachen: Türme erwachen nach 5 und nach 12 Wellen und bekommen dabei eigene Fähigkeiten
  - Stufe II bringt bei diesen Schulen eine Fähigkeit (`adepts`), einige Türme und Meisterschaften sind neu. 22 neue Modelle, eigene Geschosse und Einschläge
- 6.0, Gold: weniger Gold je Kill und Welle, Gegner ab Welle 8 schwächer (`relief`), jeder Turm über 12 kostet 8 % mehr (`crowd6`). Am Ende rund 34 statt 42 Türme
- Balance 6.0, simuliert: Veteran gezielt 56 %, gleichmäßig gemischt 69 % (je 192 Partien), Normal gezielt 69 % (96). Veteran je Governor, beide Spielweisen zusammen (je 32, rund ±17 Punkte): Selyra 44, Bramm 47, Morvane 50, Zephyra 53, Torvak 56, Vaelkor 59, Aurelia 59, Maris 63, Ilyne 72, Jinhai 72, Neressa 84, Aldren 91 %
- Karten auf Veteran 6.0, beide Spielweisen zusammen (je 48, rund ±14): Twin Gates 69, Westwatch 79, Serpent Pass 60, Ember Gorge 58, Fjordwatch 63, Thorn Spiral 46, Twin Coil 63, Labyrinth 63 %
- 12 Governors, darunter Maris (Water) und Jinhai (Jade), seit 5.7
- Alle Hybride, Dreierkombis (5.7) und zwölf Ultimates (5.8) haben eigene Mechaniken
- 5.9: „All <Turm>“ und „All towers“ upgraden mehrere Türme auf einmal
- Balance 5.8, simuliert: Normal 71 % (768 Partien). Schwer: Zephyra 42 %, Selyra 61 %. Leicht: Neressa 89 %, Morvane 88 %. Schwerste Karten: Ember Gorge und Fjordwatch 55 %
- 5.9.1, nur Veteran: Heiler heilen 8 % statt 12 %. In Welle 28 sind die zusätzlichen Veteran-Truppen Shield statt Healer. Normal ist unverändert
- Balance auf Veteran, simuliert (je 768 Partien): vor 5.9.1 51 %, danach 57 %. Karten (je 96): Twin Gates 69, Westwatch 77, Serpent Pass 55, Ember Gorge 46, Fjordwatch 39, Thorn Spiral 52, Twin Coil 60, Labyrinth 56 %. Governors (je 64): Selyra 36, Zephyra 39, Vaelkor 45, Maris 45, Ilyne 50, Morvane 52, Bramm 52, Aldren 59, Torvak 66, Jinhai 66, Aurelia 80, Neressa 92 %
- Ohne jede Heilung wären es 66 % (384 Partien). 6 % statt 8 % Heilung brachte keinen messbaren Unterschied (384 Partien)
- 5.9.2, Balance-Paket (gilt in beiden Modi). Neressa schwächer: Plague Cauldron, Acid Spitter, Spore Flood (24 % statt 36 %), beide Wege. Selyra stärker: Rune Eye, Arcane Barrage, Leyline Obelisk, Time Warp verlangsamt zusätzlich 6 s, beide Wege. Zephyra stärker: Wind Harp, Gale Cannon, Wind nur noch 10 % schwächer gegen Bodentruppen, beide Wege. Fjordwatch: Druck (zone in basePressure) .85 statt 1.08
- Balance 5.9.2, simuliert (je 768 Partien): Veteran 60 %, Normal 74 %. Veteran je Governor (je 64, rund ±12 Punkte): Selyra 48, Zephyra 48, Bramm 50, Morvane 53, Maris 55, Jinhai 55, Vaelkor 58, Torvak 58, Ilyne 63, Aurelia 73, Aldren 75, Neressa 86 % (mit ähnlichen Fassungen zusammen rund 77 %, 256 Partien). Karten: Ember Gorge 43, Fjordwatch 50, Thorn Spiral 53 % am schwersten
- Gelernt: Weniger Gift allein und ein schwächerer Heldenzauber allein bremsen Neressa kaum. Werte aus unter 100 Partien schwanken stark

## Offen
- 6.10.1: Robins Eindruck beim Spielen steht aus, vor allem Avalanche (stärker) und Sun Beacon, Hexing Prism, Time Gate, Scales of Fate (in langen Wellen schwächer)
- 6.10: Robins Eindruck beim Spielen steht aus, auch das Antippen der Fachwörter auf dem echten iPhone
- 6.9 und 6.9.1: Robins Eindruck beim Spielen steht aus
- 6.7: Robins Eindruck beim Spielen steht aus, auch ob die Farbflecken weg sind.
- 6.8: Robins Eindruck zu den neuen Dreiern beim Spielen steht aus, vor allem Steam Tempest, Glacier Breaker III und Archangel Battery III (eher schwach) und die Bildrate bei 5×
- 6.6: Robins Eindruck zu den neuen Karten steht aus. Normal ist auf ihnen nicht gemessen, ein echtes Handy nicht getestet
- 6.5: Robins Eindruck steht aus. Selyra ist in der Simulation mit 16 % klar die schwächste Klasse, sie verliert meist nach Welle 35 ohne einzelne erkennbare Ursache. Ausgleich noch nicht besprochen. Ascension 1 bis 8 kommt auf 6.5 obendrauf und ist damit nicht gemessen
- Sonne und Mond zweier Ultimates (`t.sun`, `t.moon` in `game/fx.mjs`, x=9.4) stehen noch an der Stelle der alten, kleineren Karte, nur Optik
- 6.2 und 6.3: Robins Eindruck zur Balance steht aus. Länge und Tempo passen („länge ist ok, kein ruckeln“, 29.12.2026, am Computer).
- 6.4: Robins Eindruck zu den 17 neuen Zweiern beim Spielen steht aus, vor allem Phantom Garrison und Ghost Ship (eher schwach), Old Dam (eher stark) und die Bildrate bei 5×
- Tooltip-Texte: Robins Eindruck beim Spielen steht aus
- Gemischtes Bauen schien besser, weil der alte Bot rund ein Viertel des Goldes in doppelte Auren steckte und Hallentürme unterschätzte. Mit dem klügeren Bot liegt gezieltes Bauen vorne
- Normal ist mit den neuen Klassen sehr leicht (95 %), Robin hat dazu noch nichts entschieden
- 6.1: Robins Eindruck beim Spielen steht aus. Alle neun Klassen sind auf `main` zusammengeführt. `game/models.mjs` beim Zusammenführen von Branches nicht mischen, sondern die `own*`-Modelle mit `packadd.py` in die zusammengeführte Datei packen
- Der Nutzen von Bramms Bastion ließ sich in der Simulation nicht nachweisen (je 16 Partien)
- Sein Eindruck nach dem Spielen von 6.0 auf Veteran steht noch aus
- `game/models.mjs` wächst mit jeder Klasse (mit 6.8 rund 21 MB), das Laden dauert entsprechend länger
- Kartenwahl: `mapWins` nachziehen, wenn sich die Balance nach Robins Test noch ändert
- Hängt die Karte am Handy wieder, nach Handy, Browser und 2D- oder 3D-Ansicht fragen
- Ideen: Gegner, die Türme angreifen
