# Stamilevo: Becoming

*Your potential, in motion.*

An independent, offline-first personal growth app by Salim El Khoury, extracted from Praxis Build 106. Includes meditation, fitness, nutrition, wellbeing, self-development, relationships, cognitive practice, goals, journaling and insights. All records are stored locally; no account or backend.

## Independent data

Becoming stores its records separately. Use Settings → Backup & restore to export and restore Becoming JSON backups. It does not copy or import records from other apps.

## Development

Run a local static HTTP server from this directory. After changing any Becoming module, run `node scripts/bundle-becoming.cjs`. Use `node scripts/bundle-legal.cjs` after changing legal documents; rebuild the legal PDF and embedded preview using the scripts. The Pages workflow packages runtime files only. Browser and device data are never included in the repository.

Independent Build 5; original source and third-party attribution retained. Existing legal documents are adapted drafts, not legal advice.
