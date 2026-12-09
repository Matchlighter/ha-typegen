# ha-typegen

TypeScript type hints generated from a live Home Assistant: entity IDs (per domain, with JSDoc from the registries), area / floor / label refs, and service calls (data fields from service schemas/selectors, `target`, responses).

Extracted from TypeDaemon's entity type generation (`typedaemon/src/plugins/home_assistant/entity_ids.ts`).

## Design

- **Types-only root export** (`ha-typegen`): empty registry interfaces (`HassEntityIdRegistry`, `HassAreaRegistry`, `HassFloorRegistry`, `HassLabelRegistry`, `HassServiceRegistry`) + helpers (`HassEntityIds`, `HassEntityIdsOf<D>`, `HassEntityIdLike`, `HassEntityRecord<V>`, `HassEntityServiceTarget`, per-domain aliases, service call types). Generated `.d.ts` files `declare module "ha-typegen"` to fill them. This package must be the augmentation target (TS can't augment an interface through a re-exporting module), so consumers (TD, facia) re-export, never redeclare.
- **Ungenerated = permissive:** with empty registries every helper falls back to `string` / `` `${D}.${string}` `` / untyped service data, so code typechecks before generation.
- **Suggest by default:** `*Like` types accept known IDs (autocomplete + docs) or any string, so stale or label-filtered types never break a build; strict types stay available for callers that want typo errors.
- **Layers:**
  1. `ha-typegen`: types (no runtime).
  2. `ha-typegen/generate`: pure `snapshot → entries → .d.ts` text (no I/O).
  3. `ha-typegen/fetch`: snapshot fetcher (home-assistant-js-websocket; states, entity/device/area/floor/label registries, services). Source = `{ url, token }` (own connection, closed after) or `{ connection }` (caller's existing `Connection`, used as-is, left open).
  4. `ha-typegen` CLI: `HASS_URL` / `HASS_TOKEN` → writes the `.d.ts`.
