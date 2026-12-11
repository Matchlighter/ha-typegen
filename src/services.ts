// Service registry + call helpers. Types only. The registry is empty here; the generated `.d.ts` augments it
// (`declare module 'ha-typegen'`) with `'domain.service': { data, target?, response? }` entries: `target` only if the
// service takes one, `response` only if it can return one (`supports_response` `only` / `optional`).
import type { HassIdLike, HassLooseMode } from './config.js'
import type { HassEntityIds, HassEntityIdsOf, HassEntityServiceTarget } from './entities.js'
import type { EntityIdsOfDomain } from './entity-domains.js'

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

/** A service name as accepted input: known names; in loose mode any `domain.service` too (see `HassTypegenConfig`) */
export type HassServiceNameLike = HassIdLike<HassServiceName, `${string}.${string}`>

/** `T` for unknown services where they're allowed (loose mode, or services not generated); else `never` */
type IfUnknownAllowed<T> = [KnownServices] extends [never] ? T : HassLooseMode extends true ? T : never

/** Target of service `S` (`never` if it takes none; for unknown services, the generic target if allowed) */
export type HassServiceTargetOf<S extends string> = S extends KnownServices
  ? Def<S> extends { target: infer T }
    ? T
    : never
  : IfUnknownAllowed<HassEntityServiceTarget>

// A fieldless `data: {}` would accept any non-null value (`5`, `'x'`); allow only an empty object
type FieldData<D> = keyof D extends never ? Record<string, never> : D

/**
 * Data of service `S`. Target fields (`entity_id`, `area_id`, ...) are also accepted in data, as HA does, for services
 * that take a target. Only `{}` for services without fields or target. For unknown services, an untyped record if
 * allowed (loose mode, or services not generated), else `never`.
 */
export type HassServiceData<S extends string> = S extends KnownServices
  ? [HassServiceTargetOf<S>] extends [never]
    ? FieldData<Def<S>['data']>
    : Def<S>['data'] & HassServiceTargetOf<S>
  : IfUnknownAllowed<Record<string, unknown>>

/** Response of service `S` (`never` if it returns none; for unknown services `unknown` if allowed, else `never`) */
export type HassServiceResponse<S extends string> = S extends KnownServices
  ? Def<S> extends { response: infer R }
    ? R
    : never
  : IfUnknownAllowed<unknown>

// Data is optional iff it has no required keys
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type DataArgs<S extends KnownServices, D = HassServiceData<S>> = {} extends D ? [data?: D] : [data: D]

/**
 * Call args of service `S`: `[service, data, target]`. Data is optional unless it has required fields; target is
 * present only if the service takes one. For unknown services, permissive if allowed (loose mode, or services not
 * generated), else `never`.
 *
 * @example function callService<S extends HassServiceNameLike>(...args: HassServiceCall<S>): Promise<unknown>
 */
export type HassServiceCall<S extends string> = S extends KnownServices
  ? [HassServiceTargetOf<S>] extends [never]
    ? [service: S, ...DataArgs<S>]
    : [service: S, ...DataArgs<S>, target?: HassServiceTargetOf<S>]
  : IfUnknownAllowed<[service: S, data?: Record<string, unknown>, target?: HassEntityServiceTarget]>

type KnownIntegrations = keyof HassIntegrationEntityRegistry & string

/**
 * The entity IDs registered for integration `I`, as strings. Not `Registry[I] & string` / `Extract<Registry[I], string>`:
 * inferring a domain `D` through those from an expected union of IDs is quadratic (htg-8lq, see `EntityIdsOfDomain`).
 */
type IntegrationEntityIds<I extends KnownIntegrations> = HassIntegrationEntityRegistry[I] extends infer Ids
  ? Ids extends string
    ? Ids
    : never
  : never

/**
 * Known entity IDs of integration `I` (optionally only domain `D`). Falls back to {@link HassEntityIdsOf} for
 * integrations not generated.
 */
export type HassIntegrationEntityIds<
  I extends string,
  D extends string = string,
> = I extends KnownIntegrations
  ? string extends D
    ? IntegrationEntityIds<I>
    : EntityIdsOfDomain<IntegrationEntityIds<I>, D>
  : string extends D
    ? HassEntityIds
    : HassEntityIdsOf<D>

/**
 * An entity ID of integration `I` (optionally only domain `D`) as accepted input: known IDs; in loose mode any entity ID
 * (of domain `D`) too. Note loose mode can't reject a known entity of another integration but the right domain.
 */
export type HassIntegrationEntityIdLike<I extends string, D extends string = string> = HassIdLike<
  HassIntegrationEntityIds<I, D>,
  string extends D ? string : `${D}.${string}`
>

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
