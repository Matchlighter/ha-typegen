# ha-typegen

TypeScript type hints generated from a live Home Assistant: entity IDs (per domain, with JSDoc from the registries), area / floor / label refs, and service calls (data fields from service schemas/selectors, `target`, responses).

Extracted from TypeDaemon's entity type generation (`typedaemon/src/plugins/home_assistant/entity_ids.ts`).

## Design

- **Types-only root export** (`ha-typegen`): empty registry interfaces (`HassEntityIdRegistry`, `HassAreaRegistry`, `HassFloorRegistry`, `HassLabelRegistry`, `HassServiceRegistry`, `HassIntegrationEntityRegistry`, `HassTypegenConfig`) + helpers (`HassEntityIds`, `HassEntityIdsOf<D>`, `HassEntityIdLike`, `HassEntityRecord<V>`, `HassEntityServiceTarget`, per-domain aliases, service call types). Generated `.d.ts` files `declare module "ha-typegen"` to fill them. Augmenting through a module that re-exports these types works too, so consumers (TD, facia) re-export, never redeclare the interfaces. Keep one installed copy of `ha-typegen`: with two, the augmentation only reaches one.
- **Ungenerated = permissive:** with empty registries every helper falls back to `string` / `` `${D}.${string}` `` / untyped service data, so code typechecks before generation.
- **Strict knowns, configurable unknowns:** misusing a known entity / service / ref (wrong data key, select value, entity domain, ...) is always a type error. Unknowns (not generated, eg filtered out or newer than the types) are errors by default (`strict`); `loose` accepts them too (known ones are still suggested), via `--loose`, the `loose` generator option, or augmenting `HassTypegenConfig` (`{ loose: true }`) by hand.
- **Layers:**
  1. `ha-typegen`: types (no runtime).
  2. `ha-typegen/generate`: pure `snapshot → entries → .d.ts` text (no I/O).
  3. `ha-typegen/fetch`: snapshot fetcher (home-assistant-js-websocket; states, entity/device/area/floor/label registries, services). Source = `{ url, token }` (own connection, closed after) or `{ connection }` (caller's existing `Connection`, used as-is, left open).
  4. `ha-typegen` CLI: `HASS_URL` / `HASS_TOKEN` → writes the `.d.ts`.

## Usage

```sh
npm install ha-typegen
```

Node 22, 24 or ≥26 (not 25). The fetch uses Node's built-in WebSocket, and Node 25 bundles undici 7.24.x, which drops any message over 4 MiB decompressed (close code 1006, surfacing as `Connection lost`). Home Assistant batches the fetch's responses into one frame, so a mid-sized install already exceeds that. Other lines cap at 128 MiB. A `{ connection }` source uses your socket and its limits.

### CLI

```sh
HASS_URL=http://homeassistant.local:8123 HASS_TOKEN=<long-lived token> npx ha-typegen --out src/ha-types.d.ts
```

- `--out <file>`: output file (default `ha-types.d.ts`)
- `--url <url>`: Home Assistant URL (overrides `HASS_URL`); the token is env only
- `--labels <a,b>`: only entities with one of these labels (ref: ID or name; `id:` / `name:` force one)
- `--domains <a,b>`: only services of these domains
- `--no-services`: omit service types
- `--loose`: accept unknown entity IDs, service names and refs

In strict mode (default) `--labels` / `--domains` are allowlists: what they leave out is rejected. Add `--loose` to allow it.

Include the generated file in your `tsconfig.json`:

```json
{ "include": ["src", "src/ha-types.d.ts"] }
```

For the types to apply:

- The file must be part of the compilation (`include`/`files`). If it isn't, nothing errors: every type silently falls back to permissive `string`.
- `ha-typegen` must resolve from the file, as an installed dependency of the same project (one copy).
- Lint-ignore it: generated code trips rules like `@typescript-eslint/no-empty-object-type`.

### JS API

```ts
import { fetchSnapshot, generate } from 'ha-typegen/fetch'
import { generate as generateFromSnapshot } from 'ha-typegen/generate'

// Source: { url, token } (own connection, closed after) or { connection } (yours, left open)
const dts = await generate({ url, token }, { labels: ['wt'], loose: false })

// Pure, no I/O
const snapshot = await fetchSnapshot({ connection })
const same = generateFromSnapshot(snapshot, { services: false })
```

Options (`GenerateOptions`): `labels`, `services`, `serviceDomains`, `loose`.

Both ESM (`import`) and CommonJS (`require`) work. The types need TypeScript 5.4+; they are shared, so CommonJS consumers need 5.8+ (`module: nodenext`). `ha-typegen/fetch` depends on `home-assistant-js-websocket`, which is ESM-only, so requiring it relies on Node's `require()` of ESM.

### Resolving refs at runtime

`RegistryRefIndex` resolves area/floor/label refs (`HassAreaRef` etc.) to IDs by the same rules as the types:

```ts
import { RegistryRefIndex } from 'ha-typegen'

const areas = new RegistryRefIndex(snapshot.areas.map((a) => ({ id: a.area_id, name: a.name, aliases: a.aliases })))
areas.resolve('Kitchen') // ['kitchen']: bare = ID, else name, else alias; `id:` / `name:` force one
areas.resolveAll(['Kitchen', 'nope']) // ['kitchen', 'nope']: deduped; refs naming nothing kept verbatim
areas.nameOf('kitchen') // 'Kitchen'
```

### Consumers

A library built on `ha-typegen` re-exports the types instead of redeclaring them:

```ts
export type * from 'ha-typegen'
```

### Types

```ts
import type {
  HassEntityIdLike,
  HassEntityServiceTarget,
  HassAreaRef,
  HassServiceNameLike,
  HassServiceCall,
  HassServiceResponse,
} from 'ha-typegen'

const light: HassEntityIdLike<'light'> = 'light.kitchen' // known IDs only (strict); `HassLightIds` etc. per domain
const area: HassAreaRef = 'Kitchen' // ID, name or alias; `id:kitchen` / `name:Kitchen` force one
const target: HassEntityServiceTarget<HassEntityIdLike<'light'>> = { entity_id: light, area_id: 'kitchen' }

declare function callService<S extends HassServiceNameLike>(...args: HassServiceCall<S>): Promise<HassServiceResponse<S>>
await callService('light.turn_on', { brightness: 120 }, target) // data and target typed per service
```

Also `HassEntityIds`, `HassEntityIdsOf<D>`, `HassEntityRecord<V>`, `HassFloorRef` / `HassLabelRef`, `*Id` / `*Name` / `*Alias` / `*IdLike` / `*RefLike` per area/floor/label, `HassServiceName`, `HassServiceData<S>`, `HassServiceTargetOf<S>`, `HassIntegrationEntityIds<I, D>`.

### Service responses

Service responses are `unknown` unless curated: `weather.get_forecasts`, `calendar.get_events`, `todo.get_items` and `conversation.process` have hand-written types (`src/responses/`, copied from Home Assistant 2026.12.2 sources, so they may drift on HA changes). To add one, write the type in `src/responses/<domain>.ts`, export it from `src/responses/index.ts`, and map `'domain.service'` to its name in `src/responses/table.ts`.

## Releasing

Bump `version` in `package.json` and push to the default branch. CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on Node 22/24/26, then publishes if that version isn't on npm yet and pushes a `v<version>` tag. Prerelease versions (`x.y.z-beta.1`) publish under the `next` dist-tag.

Auth: npm trusted publishing (OIDC), or an `NPM_TOKEN` repo secret if set. Trusted publishing can't create a package, so the first release is manual (`npm publish`, which builds via `prepack`). Then, on npmjs.com, add a trusted publisher for this repo with workflow `ci.yml`.

