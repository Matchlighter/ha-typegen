// Area/floor/label registries + ref types. Types only. Registries are empty here; the generated `.d.ts` augments them
// (`declare module 'ha-typegen'`) with `id: { name, aliases? }` entries.
import type { HassIdLike } from './config.js'

/** Areas of the user's Home Assistant, keyed by area ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassAreaRegistry {}

/** Floors of the user's Home Assistant, keyed by floor ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassFloorRegistry {}

/** Labels of the user's Home Assistant, keyed by label ID. Empty until generated. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassLabelRegistry {}

type KnownIds<R> = keyof R & string
type KnownNames<R> = {
  [K in KnownIds<R>]: R[K] extends { name: infer N extends string } ? N : never
}[KnownIds<R>]

type KnownAliases<R> = {
  [K in KnownIds<R>]: R[K] extends { aliases: infer A extends readonly string[] } ? A[number] : never
}[KnownIds<R>]

/** Known IDs of registry `R` (any `string` until generated). */
export type HassRegistryId<R> = [KnownIds<R>] extends [never] ? string : KnownIds<R>

/** Known names of registry `R` (any `string` until generated). */
export type HassRegistryName<R> = [KnownIds<R>] extends [never] ? string : KnownNames<R>

/** Known aliases of registry `R` (any `string` until generated). */
export type HassRegistryAlias<R> = [KnownIds<R>] extends [never] ? string : KnownAliases<R>

/**
 * A ref to an entry of registry `R`: its ID, name or alias; `id:<id>` / `name:<name>` force one (facia's ref
 * convention; `name:` also takes an alias, `id:` does not). Any `string` until generated.
 */
export type HassRegistryRef<R> = [KnownIds<R>] extends [never]
  ? string
  : | KnownIds<R>
    | KnownNames<R>
    | KnownAliases<R>
    | `id:${KnownIds<R>}`
    | `name:${KnownNames<R> | KnownAliases<R>}`

/** Known area IDs (any `string` until generated). */
export type HassAreaId = HassRegistryId<HassAreaRegistry>
/** Known area names (any `string` until generated). */
export type HassAreaName = HassRegistryName<HassAreaRegistry>
/** Known area aliases (any `string` until generated). */
export type HassAreaAlias = HassRegistryAlias<HassAreaRegistry>
/** An area ID, name or alias (`id:` / `name:` force one); typos are errors once generated. */
export type HassAreaRef = HassRegistryRef<HassAreaRegistry>
/** An area ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassAreaIdLike = HassIdLike<HassAreaId>
/** An area ref ({@link HassAreaRef}) as accepted input: known refs; in loose mode any string too. */
export type HassAreaRefLike = HassIdLike<HassAreaRef>

/** Known floor IDs (any `string` until generated). */
export type HassFloorId = HassRegistryId<HassFloorRegistry>
/** Known floor names (any `string` until generated). */
export type HassFloorName = HassRegistryName<HassFloorRegistry>
/** Known floor aliases (any `string` until generated). */
export type HassFloorAlias = HassRegistryAlias<HassFloorRegistry>
/** A floor ID, name or alias (`id:` / `name:` force one); typos are errors once generated. */
export type HassFloorRef = HassRegistryRef<HassFloorRegistry>
/** A floor ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassFloorIdLike = HassIdLike<HassFloorId>
/** A floor ref ({@link HassFloorRef}) as accepted input: known refs; in loose mode any string too. */
export type HassFloorRefLike = HassIdLike<HassFloorRef>

/** Known label IDs (any `string` until generated). */
export type HassLabelId = HassRegistryId<HassLabelRegistry>
/** Known label names (any `string` until generated). */
export type HassLabelName = HassRegistryName<HassLabelRegistry>
/** Known label aliases (any `string` until generated). */
export type HassLabelAlias = HassRegistryAlias<HassLabelRegistry>
/** A label ID, name or alias (`id:` / `name:` force one); typos are errors once generated. */
export type HassLabelRef = HassRegistryRef<HassLabelRegistry>
/** A label ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassLabelIdLike = HassIdLike<HassLabelId>
/** A label ref ({@link HassLabelRef}) as accepted input: known refs; in loose mode any string too. */
export type HassLabelRefLike = HassIdLike<HassLabelRef>
