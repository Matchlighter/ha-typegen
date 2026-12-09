// Area/floor/label registries + ref types. Types only. Registries are empty here; the generated `.d.ts` augments them
// (`declare module 'ha-typegen'`) with `id: { name, aliases? }` entries.

/** Shape of an area/floor/label registry entry (generated entries may carry more). */
export interface HassRegistryEntry {
  name: string
  aliases?: readonly string[]
}

/** Areas of the user's Home Assistant, keyed by area ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassAreaRegistry {}

/** Floors of the user's Home Assistant, keyed by floor ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassFloorRegistry {}

/** Labels of the user's Home Assistant, keyed by label ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassLabelRegistry {}

/** Suggests `T` but accepts any string. */
export type StringLike<T extends string> = T | (string & {})

type KnownIds<R> = keyof R & string
type KnownNames<R> = {
  [K in KnownIds<R>]: R[K] extends { name: infer N extends string } ? N : never
}[KnownIds<R>]

/** Known IDs of registry `R` (any `string` until generated). */
export type HassRegistryId<R> = [KnownIds<R>] extends [never] ? string : KnownIds<R>

/** Known names of registry `R` (any `string` until generated). */
export type HassRegistryName<R> = [KnownIds<R>] extends [never] ? string : KnownNames<R>

/**
 * A ref to an entry of registry `R`: its ID or name; `id:<id>` / `name:<name>` force one (facia's ref convention).
 * Any `string` until generated.
 */
export type HassRegistryRef<R> = [KnownIds<R>] extends [never]
  ? string
  : KnownIds<R> | KnownNames<R> | `id:${KnownIds<R>}` | `name:${KnownNames<R>}`

/** Known area IDs (any `string` until generated). */
export type HassAreaId = HassRegistryId<HassAreaRegistry>
/** Known area names (any `string` until generated). */
export type HassAreaName = HassRegistryName<HassAreaRegistry>
/** An area ID or name (`id:` / `name:` force one); typos are errors once generated. */
export type HassAreaRef = HassRegistryRef<HassAreaRegistry>
/** An area ID; known IDs are suggested, any string accepted. */
export type HassAreaIdLike = StringLike<HassAreaId>
/** An area ref ({@link HassAreaRef}); known refs are suggested, any string accepted. */
export type HassAreaRefLike = StringLike<HassAreaRef>

/** Known floor IDs (any `string` until generated). */
export type HassFloorId = HassRegistryId<HassFloorRegistry>
/** Known floor names (any `string` until generated). */
export type HassFloorName = HassRegistryName<HassFloorRegistry>
/** A floor ID or name (`id:` / `name:` force one); typos are errors once generated. */
export type HassFloorRef = HassRegistryRef<HassFloorRegistry>
/** A floor ID; known IDs are suggested, any string accepted. */
export type HassFloorIdLike = StringLike<HassFloorId>
/** A floor ref ({@link HassFloorRef}); known refs are suggested, any string accepted. */
export type HassFloorRefLike = StringLike<HassFloorRef>

/** Known label IDs (any `string` until generated). */
export type HassLabelId = HassRegistryId<HassLabelRegistry>
/** Known label names (any `string` until generated). */
export type HassLabelName = HassRegistryName<HassLabelRegistry>
/** A label ID or name (`id:` / `name:` force one); typos are errors once generated. */
export type HassLabelRef = HassRegistryRef<HassLabelRegistry>
/** A label ID; known IDs are suggested, any string accepted. */
export type HassLabelIdLike = StringLike<HassLabelId>
/** A label ref ({@link HassLabelRef}); known refs are suggested, any string accepted. */
export type HassLabelRefLike = StringLike<HassLabelRef>
