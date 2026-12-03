# Mission Board

Personal task dashboard with game mechanics: React + Vite dashboard (`src/client`), Express +
SQLite API (`src/server`), game rules shared by both (`src/shared`). See README.md for features and
how to run it.

## Code style

**All code follows [STYLE.md](STYLE.md).** Read it before writing or changing code, and follow it for
new files too: folder layout (`pages/<feature>/` with `hooks/`, `common/`, `__tests__/`), arrow-function
components and utilities, `interface` only for component props and `type` for everything else, named
exports, components under ~150 lines, guard clauses, comments that explain why.

Before committing, run and make sure all pass (CI runs the same checks):

```bash
npm run lint:fix && npm run format
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
```

Don't disable a lint rule to get past it; change the code instead. If a rule in STYLE.md really
doesn't fit, update STYLE.md and `eslint.config.js` together in the same change.

## Working on this repo

- Keep behaviour and existing data intact: schema changes go through `Store.migrate()` in
  `src/server/db.ts` with a new `schema_version`.
- Game rules (credits, XP, levels, ranks, validation) live in `src/shared` so client and server agree.
- Both looks (Cyberpunk and Fantasy) must keep working. Each look has its own files: wording in
  `src/client/constants/skins/<look>Skin.ts`, styling in `src/client/styles/skins/<look>.css`
  (see STYLE.md section 9).
