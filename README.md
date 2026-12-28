# Becoming

An independent, offline-first personal growth app by Salim El Khoury, extracted from Praxis Build 106. Includes meditation, fitness, nutrition, wellbeing, self-development, relationships, cognitive practice, goals, journaling and insights. All records are stored locally; no account or backend.

## Transfer existing records

Open Becoming → Settings → Transfer from Praxis. Select **Copy from Praxis on this device** when both apps can access the same browser origin, or export a Praxis JSON backup and select **Import Praxis JSON backup**. Transfer requires confirmation, validates all records and copies growth records, journal/reviews and their linked habits/actions. The original Praxis database is not edited. Subsequent records and backups are independent. A prior Becoming snapshot is retained when replacing data. The app does not automatically import unrelated organizer records.

## Development

Run a local static HTTP server from this directory. After changing any Becoming module, run `node scripts/bundle-becoming.cjs`. Use `node scripts/bundle-legal.cjs` after changing legal documents; rebuild the legal PDF and embedded preview using the scripts. The Pages workflow packages runtime files only. Browser and device data are never included in the repository.

Independent Build 1; original source and third-party attribution retained. Existing legal documents are adapted drafts, not legal advice.
