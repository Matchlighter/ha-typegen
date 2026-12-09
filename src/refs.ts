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
/** An area ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassAreaIdLike = HassIdLike<HassAreaId>
/** An area ref ({@link HassAreaRef}) as accepted input: known refs; in loose mode any string too. */
export type HassAreaRefLike = HassIdLike<HassAreaRef>

/** Known floor IDs (any `string` until generated). */
export type HassFloorId = HassRegistryId<HassFloorRegistry>
/** Known floor names (any `string` until generated). */
export type HassFloorName = HassRegistryName<HassFloorRegistry>
/** A floor ID or name (`id:` / `name:` force one); typos are errors once generated. */
export type HassFloorRef = HassRegistryRef<HassFloorRegistry>
/** A floor ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassFloorIdLike = HassIdLike<HassFloorId>
/** A floor ref ({@link HassFloorRef}) as accepted input: known refs; in loose mode any string too. */
export type HassFloorRefLike = HassIdLike<HassFloorRef>

/** Known label IDs (any `string` until generated). */
export type HassLabelId = HassRegistryId<HassLabelRegistry>
/** Known label names (any `string` until generated). */
export type HassLabelName = HassRegistryName<HassLabelRegistry>
/** A label ID or name (`id:` / `name:` force one); typos are errors once generated. */
export type HassLabelRef = HassRegistryRef<HassLabelRegistry>
/** A label ID as accepted input: known IDs; in loose mode any string too (see {@link HassTypegenConfig}). */
export type HassLabelIdLike = HassIdLike<HassLabelId>
/** A label ref ({@link HassLabelRef}) as accepted input: known refs; in loose mode any string too. */
export type HassLabelRefLike = HassIdLike<HassLabelRef>
