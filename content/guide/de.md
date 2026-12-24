# Stimme klonen mit KI: Anleitung Schritt für Schritt

[English](../README.md) · [Dansk](README.da.md) · **Deutsch** · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Eine praktische Anleitung zum Klonen von Stimmen mit KI: Stimmprobe aufnehmen, Text vorbereiten, Ergebnis prüfen, das passende Tool wählen und die Regeln einhalten. Sie gilt für alle Tools zum Klonen von Stimmen.

Geschrieben von den Machern von [AI Voice Cloning](https://aivoicecloning.dev/de), einem Open-Source-Dienst zum Klonen von Stimmen. Was nur unseren Dienst betrifft, ist so gekennzeichnet.

**Inhalt:** [Kurze Antwort](#kurze-antwort) · [Wie funktioniert das Klonen von Stimmen mit KI?](#wie-funktioniert-das-klonen-von-stimmen-mit-ki) · [Schritt 1. Hol die Erlaubnis ein](#schritt-1-hol-die-erlaubnis-ein) · [Schritt 2. Nimm die Stimmprobe auf](#schritt-2-nimm-die-stimmprobe-auf) · [Schritt 3. Bereite den Text vor](#schritt-3-bereite-den-text-vor) · [Schritt 4. Erzeugen und prüfen](#schritt-4-erzeugen-und-prüfen) · [Schritt 5. Eine andere Sprache sprechen](#schritt-5-eine-andere-sprache-sprechen) · [Häufige Probleme und Lösungen](#häufige-probleme-und-lösungen) · [So wählst du ein Tool zum Klonen von Stimmen](#so-wählst-du-ein-tool-zum-klonen-von-stimmen) · [Fragen und Antworten](#fragen-und-antworten)

## Kurze Antwort

Um eine Stimme zu klonen, nimm in einem ruhigen Raum 10 bis 30 Sekunden lang eine einzelne Person beim Sprechen auf. Lade die Aufnahme in ein Tool zum Klonen von Stimmen hoch, gib einen Text ein und lass ihn vorlesen. Klone nur deine eigene Stimme oder die einer Person, die zugestimmt hat.

## Wie funktioniert das Klonen von Stimmen mit KI?

Ein Modell zur Sprachsynthese erhält eine Stimmprobe und einen Text und liest den Text mit einer ähnlichen Stimme vor. Es gibt zwei Verfahren:

| | Klonen anhand einer kurzen Stimmprobe | Training mit Aufnahmen einer Stimme |
|---|---|---|
| Auch genannt | Zero-Shot, sofortiges Klonen | Fine-Tuning, professionelles Klonen |
| Benötigte Aufnahme | Wenige Sekunden | Meist eine halbe Stunde bis mehrere Stunden |
| Fertig | Sofort | Nach dem Training |
| Geeignet für | Die meisten Aufgaben, Entwürfe, viele Stimmen | Eine oft genutzte Stimme, bei der Feinheiten zählen |

In dieser Anleitung geht es um das erste Verfahren.

## Schritt 1. Hol die Erlaubnis ein

- Für deine eigene Stimme brauchst du keine Erlaubnis. Für jede andere brauchst du eine klare Zustimmung, am besten schriftlich.
- Vereinbare mit der Person, wo und wie lange die Stimme verwendet wird und was passiert, wenn sie es sich anders überlegt.
- Nutze einen Klon nie, um Menschen zu täuschen, dich als jemand anderes auszugeben oder eine Stimmerkennung zu umgehen.
- Weise deine Zuhörer darauf hin, dass die Stimme künstlich erzeugt wurde, wenn das Gesetz oder die Plattform das verlangt. Die Regeln unterscheiden sich je nach Land.

## Schritt 2. Nimm die Stimmprobe auf

Die Stimmprobe ist wichtiger als jede Einstellung: Das Modell kann neben der Stimme auch Rauschen, Hall und Stimmung übernehmen.

- [ ] Nur eine Person, keine Musik, keine anderen Stimmen
- [ ] Ein ruhiger Raum mit Polstermöbeln, keine Küche und kein leeres Büro
- [ ] Immer der gleiche Abstand zum Mikrofon
- [ ] 10 bis 30 Sekunden am Stück sprechen
- [ ] Sprich so, wie die geklonte Stimme klingen soll. Für einen ruhigen Tonfall sprich auch bei der Aufnahme ruhig
- [ ] Keine Übersteuerung: Wenn der Ton an lauten Stellen knackt, geh weiter vom Mikrofon weg
- [ ] Ganze Sätze, Anfang und Ende nicht abgeschnitten

Ein Text zum Vorlesen mit einem Aussagesatz, einer Aufzählung und einer Frage:

> Heute Morgen ging ich zu Fuß zum Markt am Fluss. Die Händler legten schon Äpfel, Brot und Blumen aus. Kennen Sie dieses Gefühl, wenn eine Stadt gerade erst aufwacht? Ich kaufte mir einen Kaffee, setzte mich auf eine Bank und hörte einfach zu.

Wenn du schon eine Aufnahme hast, schneide mit [ffmpeg](https://ffmpeg.org) einen sauberen Ausschnitt heraus. Dieser Befehl beginnt bei Sekunde 5 und speichert einen 20 Sekunden langen Ausschnitt als Mono-WAV-Datei:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Wenn das Tool eine Abschrift der Stimmprobe verlangt, gib den genauen Wortlaut ein. Bei vielen Modellen klingt die geklonte Stimme dadurch dem Original ähnlicher.

## Schritt 3. Bereite den Text vor

- Schreib Zahlen, Daten und Abkürzungen aus, wenn die Aussprache wichtig ist: „fünfundzwanzig Prozent“ statt „25 %“.
- Setze Pausen mit Satzzeichen. Teile sehr lange Sätze.
- Wird ein ungewöhnlicher Name falsch gelesen, schreib ihn so, wie er klingt.
- Lass lange Texte absatzweise vorlesen. Bei einem Fehler musst du dann nur den betroffenen Absatz neu erzeugen.

## Schritt 4. Erzeugen und prüfen

1. Beginne mit zwei oder drei Sätzen, nicht mit dem ganzen Text.
2. Hör dir die Aufnahme mit Kopfhörern an. Klingt es nach derselben Person? Sind alle Wörter da? Stimmt die Betonung?
3. Klingt die Stimme anders als das Original, nimm eine andere Stimmprobe. Stimmt die Aussprache nicht, ändere den Text.
4. Erzeuge den Rest und hör dir die gesamte Aufnahme an, bevor du sie veröffentlichst. Modelle zur Sprachsynthese lassen manchmal Wörter aus oder wiederholen sie.

## Schritt 5. Eine andere Sprache sprechen

Viele Modelle können auch andere Sprachen sprechen als die der Stimmprobe. Der Text muss in der Zielsprache vorliegen. Übersetze ihn bei Bedarf vorher selbst oder lass das Tool ihn übersetzen.

- Ein leichter Akzent der Ausgangssprache kann bleiben.
- Maschinelle Übersetzung macht Fehler. Lass Wichtiges von Muttersprachlern prüfen.
- Die Qualität variiert je nach Sprache. Teste die Sprachausgabe in deiner Sprache, bevor du ein Projekt damit planst.

## Häufige Probleme und Lösungen

| Problem | Wahrscheinliche Ursache | Was tun |
|---|---|---|
| Die Stimme klingt anders als das Original | Zu kurze, verrauschte oder untypische Stimmprobe | 20 bis 30 Sekunden lang wie gewohnt sprechen und dabei auf eine störungsfreie Aufnahme achten |
| Rauschen oder Hall im Ergebnis | Steckt schon in der Probe | In einem ruhigeren Raum mit Polstermöbeln aufnehmen |
| Eintöniges Vorlesen | Die Probe ist eintönig | Eine lebendigere Probe aufnehmen |
| Wörter fehlen oder kommen doppelt | Lange Sätze oder Absätze | Kürzen und diesen Teil neu erzeugen |
| Zahlen werden falsch gelesen | Ziffern und Abkürzungen | Als Wörter ausschreiben |
| Die Stimme klingt in jedem Abschnitt anders | Unterschiedliche Stimmproben oder Modelle | Für das ganze Projekt dieselbe Stimmprobe und dasselbe Tool verwenden |

## So wählst du ein Tool zum Klonen von Stimmen

Stell dir diese Fragen zu jedem Tool, das du vergleichst:

1. **Sprachen.** Unterstützt das Tool deine Sprache, und kannst du dir ein Hörbeispiel anhören?
2. **Probe.** Wie lang muss sie sein, und ist ein Training nötig?
3. **Datenschutz.** Wer erhält die Stimmprobe? Werden damit Modelle trainiert? Kannst du sie löschen?
4. **Rechte.** Darfst du das Ergebnis kommerziell nutzen?
5. **Preis.** Brauchst du ein Abo oder zahlst du nach Verbrauch? Verfällt ungenutztes Guthaben?
6. **Zustimmung.** Fragt das Tool nach der Zustimmung? Wenn nicht, ist das ein schlechtes Zeichen.
7. **Hosting.** Kannst du es selbst betreiben, wenn Aufnahmen deine Server nicht verlassen dürfen?

### So beantwortet unser Dienst diese Fragen

[AI Voice Cloning](https://aivoicecloning.dev/de) spricht 30 Sprachen, verwendet Stimmproben von 5 bis 30 Sekunden Länge und trainiert damit keine Modelle. Stimmen lassen sich jederzeit löschen. Eine Stimmprobe wird nur mit Zustimmung des Nutzers an einen Partnerdienst übermittelt. Die [Nutzungsbedingungen](https://aivoicecloning.dev/de/terms) erlauben die kommerzielle Nutzung. Bezahlt wird pro Zeichen, im Abo oder einmalig, und ein neues Konto erhält 300 kostenlose Tokens. Website und Backend sind Open Source. Die Sprach-Engine ist nicht enthalten.

## Fragen und Antworten

### Wie lang sollte eine Stimmprobe sein?

Für das Klonen anhand einer kurzen Stimmprobe reicht eine klare Sprachaufnahme von 10 bis 30 Sekunden. Eine kurze, klare Aufnahme ist besser als eine lange, verrauschte.

### Kann man eine Stimme kostenlos klonen?

Ja. Offene Modelle zur Sprachsynthese laufen auf dem eigenen Rechner, meist mit einer guten Grafikkarte. Viele Online-Dienste bieten ein kostenloses Kontingent. Prüfe vor der kommerziellen Nutzung die Lizenz des Modells.

### Ist das Klonen von Stimmen legal?

Das hängt vom Land und vom Verwendungszweck ab. Am sichersten ist es, die eigene Stimme oder eine Stimme mit Zustimmung der betreffenden Person zu klonen. Sich als jemand anderes auszugeben oder Betrug zu begehen, kann rechtliche Folgen haben. Diese Anleitung ist keine Rechtsberatung.

### Was unterscheidet das Klonen von normaler Sprachausgabe?

Bei der normalen Sprachausgabe wird der Text mit einer voreingestellten Stimme vorgelesen. Beim Klonen lässt sich dafür die Stimme einer bestimmten Person verwenden.

### Wofür ist eine geklonte Stimme nützlich?

- [Hörbücher](https://aivoicecloning.dev/de/use-cases/audiobooks)
- [Kundenservice](https://aivoicecloning.dev/de/use-cases/customer-support)
- [Videos und Spiele](https://aivoicecloning.dev/de/use-cases/video-and-games)
- [Persönliche Assistenten](https://aivoicecloning.dev/de/use-cases/assistants)
- [Blogs und Podcasts](https://aivoicecloning.dev/de/use-cases/content-creators)
- [Werbung](https://aivoicecloning.dev/de/use-cases/advertising)

## Korrekturen

Fehler gefunden oder einen besseren Weg entdeckt? Eröffne ein Issue.
