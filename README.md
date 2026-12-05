# stehtmirzu – Testserver

Testumgebung für [stehtmirzu.at](https://stehtmirzu.at), erreichbar unter **test.stehtmirzu.at**.
Hier laufen Versionen, die Freund:innen ausprobieren sollen, bevor sie live gehen
(derzeit: Südtirol und EU-Programme, Branch `suedtirol-test` aus `Sruge/stehtmirzu`).

- Suchmaschinen sind ausgesperrt (`robots.txt`, `noindex`), oben steht ein gelber Test-Hinweis.
- Jeder Push auf `main` veröffentlicht die Seite (`.github/workflows/pages.yml`).
- Kein Wartungs-Workflow hier – der läuft nur im Live-Repo.

DNS beim Registrar: `CNAME` · Name `test` · Wert `sruge.github.io`.
