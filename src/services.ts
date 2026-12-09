// Service registry + call helpers. Types only. The registry is empty here; the generated `.d.ts` augments it
// (`declare module 'ha-typegen'`) with `'domain.service': { data, target?, response? }` entries: `target` only if the
// service takes one, `response` only if it can return one (`supports_response` `only` / `optional`).
import type { HassEntityIds, HassEntityIdsOf, HassEntityServiceTarget } from './entities.js'
import type { StringLike } from './refs.js'

/**
 * Services of the user's Home Assistant, keyed by `domain.service`.
 *
 * Empty here; augmented (`declare module 'ha-typegen'`) by the generated `.d.ts`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassServiceRegistry {}

/**
 * Entity IDs per integration (registry `platform`), for integration-filtered entity selectors. Generated only for the
 * integrations that service selectors reference.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassIntegrationEntityRegistry {}

type KnownServices = keyof HassServiceRegistry & string
type Def<S extends KnownServices> = HassServiceRegistry[S]

/** Known service names (any `domain.service` until service types have been generated) */
export type HassServiceName = [KnownServices] extends [never] ? `${string}.${string}` : KnownServices

/** A service name; known names are suggested, but any string is accepted */
export type HassServiceNameLike = StringLike<HassServiceName>

/** Target of service `S` (`never` if it takes none; the generic target for unknown services) */
export type HassServiceTargetOf<S extends string> = S extends KnownServices
  ? Def<S> extends { target: infer T }
    ? T
    : never
  : HassEntityServiceTarget

// A fieldless `data: {}` would accept any non-null value (`5`, `'x'`); allow only an empty object
type FieldData<D> = keyof D extends never ? Record<string, never> : D

/**
 * Data of service `S`. Target fields (`entity_id`, `area_id`, ...) are also accepted in data, as HA does, for services
 * that take a target. Only `{}` for services without fields or target. Untyped record for unknown services.
 */
export type HassServiceData<S extends string> = S extends KnownServices
  ? [HassServiceTargetOf<S>] extends [never]
    ? FieldData<Def<S>['data']>
    : Def<S>['data'] & HassServiceTargetOf<S>
  : Record<string, unknown>

/** Response of service `S` (`never` if it returns none; `unknown` for unknown services) */
export type HassServiceResponse<S extends string> = S extends KnownServices
  ? Def<S> extends { response: infer R }
    ? R
    : never
  : unknown

// Data is optional iff it has no required keys
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type DataArgs<S extends KnownServices, D = HassServiceData<S>> = {} extends D ? [data?: D] : [data: D]

/**
 * Call args of service `S`: `[service, data, target]`. Data is optional unless it has required fields; target is
 * present only if the service takes one. Permissive for unknown services.
 *
 * @example function callService<S extends HassServiceNameLike>(...args: HassServiceCall<S>): Promise<unknown>
 */
export type HassServiceCall<S extends string> = S extends KnownServices
  ? [HassServiceTargetOf<S>] extends [never]
    ? [service: S, ...DataArgs<S>]
    : [service: S, ...DataArgs<S>, target?: HassServiceTargetOf<S>]
  : [service: S, data?: Record<string, unknown>, target?: HassEntityServiceTarget]

type KnownIntegrations = keyof HassIntegrationEntityRegistry & string

/**
 * Known entity IDs of integration `I` (optionally only domain `D`). Falls back to {@link HassEntityIdsOf} for
 * integrations not generated.
 */
export type HassIntegrationEntityIds<
  I extends string,
  D extends string = string,
> = I extends KnownIntegrations
  ? Extract<HassIntegrationEntityRegistry[I], `${D}.${string}`>
  : string extends D
    ? HassEntityIds
    : HassEntityIdsOf<D>

/** A duration as HA's duration selector accepts it: `"HH:MM:SS"`, seconds, or an object of parts */
export type HassDuration =
  | string
  | number
  | { days?: number; hours?: number; minutes?: number; seconds?: number; milliseconds?: number }

/** An RGB color (`color_rgb` selector) */
export type HassColorRGB = [r: number, g: number, b: number]

/** A location (`location` selector) */
export interface HassLocation {
  latitude: number
  longitude: number
  radius?: number
}
