# Bell

Lokale Überwachung von Bell-, Rogers- und Vidéotron-Routern (Hitron CODA).

## Installation

Öffnen Sie **Integrationen** und den Store für externe Integrationen, suchen Sie **Bell** und klicken Sie auf **Installieren**.

## Konfiguration

Tragen Sie die Router-Adresse (meist `192.168.0.1`), den Admin-Benutzer (oft `cusadmin`) und das Passwort ein und klicken Sie auf **Verbindung testen**. Alles bleibt in Ihrem lokalen Netzwerk; das Passwort wird nie protokolliert. Nur in Kanada verfügbar.

## Geräte

Das Gerät **Router** zeigt, ob der Router erreichbar ist und wie viele Geräte verbunden sind. Es wird im gewählten Intervall aktualisiert (mindestens eine Minute).

## Szenen und Dashboards

- Auslöser **Gerät verbunden** und **Gerät getrennt** (Filter nach MAC-Adresse; Variablen `name`, `mac`, `ip`). Beim ersten Lesen nach dem Start wird nichts ausgelöst.
- Aktion **Verbundene Geräte aktualisieren**: liest den Router sofort; Ausgaben `online` und `connected_count`; löst keinen Auslöser aus.
- Widget **Router-Status**: Status, Geräteanzahl, Liste der verbundenen Geräte und Aktualisieren-Schaltfläche.

## Hilfe

Schlägt der Test fehl, prüfen Sie Adresse, Zugangsdaten und die Erreichbarkeit des Routers durch Gladys. Unterstützt werden Hitron-CODA-Modems; andere Modelle nicht.
