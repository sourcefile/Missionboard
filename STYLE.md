# Mission Board style guide

This is the code style for Mission Board. It is based on the
[React TypeScript Style Guide](https://react-typescript-style-guide.com/) (MIT), adapted to this
repo: a Vite + React dashboard in `src/client`, an Express + SQLite API in `src/server`, and game
rules shared by both in `src/shared`. Where the source guide contradicts itself, this file picks one
rule and says so.

All new code and every change to existing code follows this file. Most rules are checked by
`npm run lint` (ESLint) and `npm run format:check` (Prettier), and CI fails when they don't pass.
Run `npm run lint:fix && npm run format` before committing.

## 1. Principles

- **Minimal mental overhead.** Code reads without comments, and you can guess where a file lives.
- **Predictability.** One structure for folders, files and components. Naming and ordering are the
  same everywhere.
- **Clarity over flexibility.** There is one way to write a thing; use it, even if another works.
- **Encapsulation.** A feature keeps its components, hooks, constants and utilities in its own
  folder.
- **No unnecessary abstraction.** No wrapper functions that only forward, no prop drilling through
  layers that don't use the prop, no premature memoisation.
- **Early returns.** Handle the odd cases first and return; keep the main path unindented.
- **Separation of concerns.** Components render. Data loading, mutations and business rules live in
  hooks and utility functions. Game rules live in `src/shared` so the server and client agree.

## 2. Folder structure

```
src/
  client/                    React dashboard (Vite)
    main.tsx                 entry point: fonts, styles, mounts <Board />
    styles/                  CSS, see section 9
      index.css              imports every file below, in cascade order
      base.css, hud.css, missions.css, ...   one file per part of the board
      skins/
        cyberpunk.css        everything only the Cyberpunk look has
        fantasy.css          everything only the Fantasy look has
    constants/               app-wide constants and utilities (used by more than one feature)
      skins/                 the looks: one file per look, plus what they share
        cyberpunkSkin.ts     Cyberpunk wording and theme colour
        fantasySkin.ts       Fantasy wording and theme colour
        skinsConstants.ts    SKINS (all looks by name), SKIN_NAMES, default look, storage key
        skinUtils.ts         load / apply the chosen look
        types.ts             Skin, SkinName
        index.ts
      index.ts
    common/                  shared UI components and hooks (used by more than one feature)
    pages/
      board/                 one folder per feature (page)
        Board.tsx            the feature's root component, named after the folder
        index.ts             barrel: what the rest of the app may import
        boardApi.ts          HTTP calls for this feature
        boardConstants.ts    constants only this feature uses
        boardUtils.ts        utilities only this feature uses
        types.ts             types only this feature uses
        hooks/               hooks only this feature uses (useBoard.ts, ...)
        common/              components only this feature uses
          CreditLog.tsx      a small component can be a flat file...
          MissionForm/       ...a component with parts gets a folder of the same name
            MissionForm.tsx
            KindFields.tsx
            index.ts
          index.ts
        __tests__/           tests for this feature (Board.test.tsx, boardUtils.test.ts)
  server/                    Express API + SQLite store
    __tests__/
  shared/                    game rules used by client and server
    game/                    gameConstants.ts, gameUtils.ts, gameValidation.ts, types.ts, index.ts
    ranks/                   ranksConstants.ts, ranksUtils.ts, ranksValidation.ts, types.ts, index.ts
    __tests__/
```

- **Features live in `pages/<feature>/`.** Everything a feature needs sits inside its folder.
  Keep nesting to about three levels below `pages/`.
- **Move code up only when a second feature needs it.** A component used by two features moves to
  `client/common/`; a constant or utility moves to `client/constants/`; a hook moves to
  `client/common/hooks/`. Until then it stays in the feature.
- **`config/` is only for external integrations** (analytics, auth providers, ...). We have none
  yet, so there is no `config/` folder.
- **File names:** components and their folders are PascalCase and match
  (`MissionForm/MissionForm.tsx`). Hooks are `useThing.ts`. Feature files are prefixed with the
  feature: `boardConstants.ts`, `boardUtils.ts`, `boardApi.ts`. Types shared inside a folder go in
  `types.ts`.
- **Tests** sit in a `__tests__/` folder next to the code they test, named `<File>.test.ts(x)`.
  Test fixtures go in `__tests__/__mocks__/`.
- **Fonts** come from `@fontsource/*` packages; there are no image assets in `src/`.

### Barrel files (`index.ts`)

- Add an `index.ts` to each feature folder, each component folder, `common/` folders, `constants/`
  and each `shared/` module, so imports use the folder path:
  `import { MissionForm } from './common'`, not `'./common/MissionForm/MissionForm'`.
- Barrels re-export names explicitly (`export { MissionForm } from './MissionForm'`). Never
  `export * from`, and keep barrels scoped to their folder, never one app-wide barrel.
- Inside a folder, import siblings directly (`./KindFields`), not through the folder's own barrel,
  to avoid import cycles.
- Server code imports shared code through the barrel with the `.js` extension Node needs:
  `import { validateTask } from '../shared/game/index.js'`.

### Imports

- Named imports only. **No wildcard imports** (`import * as x`). _(lint)_
- **Named exports only**, no `export default`. _(lint; config files like `vite.config.ts` are the
  exception because the tools require it)_
- Type-only imports use `type`: `import { type Task } from '...'`. _(lint, auto-fixed)_

## 3. Components

- **Always arrow-function components**: `export const MissionCard = ({ task }: MissionCardProps) => {...}`.
  No `function` declarations anywhere, for components or utilities. _(lint)_
- **One responsibility per component.** Split when a component:
  - goes past **~150 lines** _(lint: `max-lines` 150, not counting blank lines and comments)_,
  - handles more than one job (e.g. data loading and rendering),
  - has deeply nested JSX,
  - repeats JSX that could be one component.
- **Component file name = component name** (`ShopItem.tsx` exports `ShopItem`). One exported
  component per file; tiny private helpers in the same file are fine.
- **Early returns** for loading, error and empty states. Avoid nested `if / else` that returns.

### Order inside a component

1. Hooks (`useState`, `useMemo`, custom hooks, ...)
2. Non-function variables (derived values, constants)
3. `useEffect` calls
4. Functions (event handlers, helpers)
5. Early returns, then the final `return` with the JSX

### Spacing

- No blank lines between consecutive hook calls or between consecutive variable declarations.
- A blank line before and after each `useEffect`.
- A blank line between function declarations (`const handleX = () => {...}`).
- A blank line before a `return` that follows other statements in the same block. A function whose
  only statement is the return, or a one-line guard `if (!x) return`, needs none. _(lint)_
  > The source guide contradicts itself here ("always a blank line before the final return" vs.
  > "no blank line before the final return"). We follow its code examples: blank line, unless the
  > return is the only statement.

### JSX

- With no logic, return the JSX directly: `export const Hint = ({ text }: HintProps) => <p>{text}</p>`.
- Wrap multi-line JSX in parentheses (Prettier does this).
- Avoid deep nesting: pull a sub-tree into its own component instead.
- **Naming:** components are PascalCase, everything else is camelCase. Event-handler props are
  `onThing`, the handlers that implement them are `handleThing`.

### Loading and empty states

- A loading or empty state mirrors the layout of the real component (same wrapper and class names)
  so the page doesn't jump.

## 4. Functions and utilities

- Write functions as `const name = (...) => {...}`. _(lint)_
- Keep functions flat: use guard clauses instead of wrapping the main path in `if`.

  ```ts
  // Good
  const levelLabel = (skill?: Skill) => {
    if (!skill) return ''

    return `${skill.name} ${levelOf(skill.xp)}`
  }
  ```

- Guards: no braces around a one-line body (`if (!x) return null`); braces around a multi-line
  body, and then the `return` sits on its own line. _(lint: `curly: multi-or-nest`)_
- No `else` after a `return`. _(lint)_
- **Utility modules export at the bottom** in one list: define the functions with `const`, then
  `export { levelOf, levelProgress, xpForLevel }`. Components and hooks use inline `export const`.
- Business rules (credits, XP, levels, ranks, periods, validation) belong in `src/shared`, never in
  a component.

## 5. Data fetching (adapted from the guide's GraphQL section)

We use a small REST API instead of GraphQL. The same ideas apply:

- A feature's HTTP calls live in `pages/<feature>/<feature>Api.ts`; one function per endpoint,
  named after what it does (`completeTask`, `redeemReward`).
- Components never call `fetch` or the API module directly. A hook in the feature's `hooks/`
  folder (e.g. `useBoard`) owns the state and exposes actions; components get data and callbacks
  through props.
- Hook return types are a `type` named `Use<HookName>Return` (`UseBoardReturn`).
- Name loading and error flags as booleans: `isLoading`, `hasError`.
- API routes in `src/server/app.ts` validate input with the functions in `src/shared` and answer
  errors as `{ error: string }` with a plain-English message.

## 6. Types

- **`interface` only for component props**, named `<Component>Props`. _(lint)_
- **`type` for everything else**: data shapes, hook returns, function returns, API payloads,
  unions. _(lint)_
- Combine types with `&` (`type Task = Required<TaskInput> & { id: number }`), not `extends`.
- Use `Pick<>`, `Omit<>` and `Extract<>` to derive types instead of re-declaring fields.
- Use string-literal unions, not `enum`. _(lint)_
- Type names are PascalCase. _(lint)_
- Keep types minimal; don't add a type alias that only renames another type.
- No `any`. When data comes from outside (request bodies, DB rows), type it `unknown` and narrow it.
  _(lint)_

## 7. Comments

- Prefer a clear name over a comment. If code needs a comment to explain _what_ it does, rename or
  refactor it first.
- Comment the **why**: a workaround, a browser quirk, a rule that isn't obvious from the code. Keep
  it short and directly above the line it explains.
- Use JSDoc (`/** ... */`) to document exported functions, types and fields whose meaning isn't
  obvious from the name.
- Use `@see <link>` in JSDoc when a workaround needs a reference.
- TODOs are JSDoc only: `/** @todo Short description */`, with the issue number if there is one.
  Never `// TODO` or `// @todo`. _(lint)_
- Don't comment obvious code.
- Move complex `useEffect` logic into a named function instead of commenting it inline.

## 8. Formatting (Prettier)

Prettier formats every file; don't hand-format. Settings (`.prettierrc.json`), chosen to match the
style guide's examples:

- no semicolons
- single quotes, also in JSX attributes
- trailing commas everywhere
- 100-character lines
- 2-space indentation

## 9. Styles and looks (skins)

The board has two looks, Cyberpunk (the default) and Fantasy, picked in the header. The chosen look
is set as `data-skin` on `<html>`.

- **One CSS file per part of the board** in `src/client/styles/` (`hud.css`, `missions.css`,
  `missionForm.css`, ...), all imported by `styles/index.css`. `main.tsx` imports only
  `styles/index.css`. A new part of the board gets its own file, added to `index.css`.
- **The import order in `index.css` is the cascade order.** A later file may refine an earlier one,
  so add files where they belong and don't reorder without checking both looks.
- **Shared files hold layout and the default look, written with tokens** (`var(--cyan)`,
  `var(--panel)`, `var(--f-display)`, ...), never with a skin selector.
- **Everything that belongs to one look goes in `styles/skins/<look>.css`:** its fonts
  (`@import '@fontsource/...'`), its tokens, its page atmosphere and every rule that only that look
  needs. Cyberpunk sets its tokens on plain `:root`, so it is also the look before a skin is applied.
  Every other look scopes all its rules under `[data-skin='<look>']` and is imported last.
  _A `[data-skin=...]` selector outside `styles/skins/` is a mistake._
- **Wording and settings per look go in `src/client/constants/skins/<look>Skin.ts`**, one `Skin`
  object per file, collected in `SKINS` in `skinsConstants.ts`. Components take wording from the
  current look's `Skin` rather than hard-coding it.
- **Adding a look:** add its name to `SkinName`, add `<look>Skin.ts` and register it in `SKINS`, add
  `styles/skins/<look>.css` and import it at the end of `styles/index.css`. Check that every existing
  look still works.

## 10. Feature flags

We have none. If we add one, follow the guide: one central `Record<FlagName, boolean>` with a
`FlagName` union type, read through a `useFlag('name')` hook that also honours a localStorage
override. Use flags only for real rollouts or redesigns, and remove them once the feature is stable.

## 11. Server code (`src/server`) and shared rules (`src/shared`)

The source guide is about React; these parts follow it where it applies:

- Same rules for types (`type`, never `interface`), functions (`const` arrows), named exports,
  imports, comments and formatting.
- The `Store` class in `db.ts` is the one place where a class is fine: it owns the SQLite
  connection. Its methods are ordinary methods.
- Every schema change bumps `schema_version` and adds a migration step in `Store.migrate()`; existing
  databases must keep working.

## 12. Tooling and CI

| Command                | What it does                                |
| ---------------------- | ------------------------------------------- |
| `npm run lint`         | ESLint with the rules marked _(lint)_ above |
| `npm run lint:fix`     | Fixes what ESLint can fix by itself         |
| `npm run format`       | Formats every file with Prettier            |
| `npm run format:check` | Fails if any file isn't formatted           |
| `npm run typecheck`    | TypeScript, client and server               |
| `npm test`             | Vitest                                      |

CI (`.github/workflows/ci.yml`) runs `format:check`, `lint`, `typecheck`, `test` and `build` on every
pull request. A pull request that breaks the style doesn't pass.
