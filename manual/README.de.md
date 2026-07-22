# Manuelle Stationsschicht

Manual-Dateien sind dauerhafte Quelldaten. Generierte Dateien in `playlists/`, `defaults/` und `generated/` können vom Importer überschrieben werden und dürfen nicht als Persistenzmechanismus bearbeitet werden.

`manual/stations.json` speichert kuratierte Stationen, Aliasse, Sprachen, Länder, Tags, Notizen und einen oder mehrere Endpunkte. Mehrere Endpunkte sind korrekt, wenn es unterschiedliche Streams sind: MP3, AAC, HLS, Backup-CDN-URLs oder verschiedene Bitraten.

`manual/defaults.json` steuert die Standardpakete. `requiredStationIds` müssen veröffentlicht werden, wenn die Station aktiv ist und einen veröffentlichbaren Endpunkt hat. `preferredStationIds` werden vor normalen automatischen Einträgen sortiert. `maximumStations` begrenzt Stationen, nicht Endpunkte.

Zum Hinzufügen einer Station: stabile `id` setzen, Sprachcodes wie `en` oder `de` eintragen, Endpunkte mit stabilen IDs hinzufügen und Dry-run ausführen. Temporär defekte manuelle Endpunkte bleiben in `manual/stations.json`; rejected Endpunkte werden nicht veröffentlicht, bis sie wieder validiert sind. Deaktivierung erfolgt mit `enabled: false` oder `disabled: true`, nicht durch Löschen der Historie.

Doppelte Station-IDs, Endpoint-IDs, unbekannte Default-Station-IDs und doppelte canonical URLs innerhalb einer manuellen Station schlagen bei der Validierung fehl. Anwendungen lesen den public catalog, schreiben aber nicht nach GitHub zurück.

BBN/BBS-Beispiel: Die echten Daten zeigen BBN Radio, nicht BBS. BBN Radio English geht nach `en`; BBN Radio German geht nach `de`. Spanische und portugiesische BBN-Dienste wurden im Upstream gefunden, aber dieses Repository hat kein aktives `es`- oder `pt`-Default-Paket; sie sind deshalb dokumentiert und nicht in falsche aktive Locales einsortiert.
