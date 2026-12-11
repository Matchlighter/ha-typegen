// Entity ID registry + helpers (ported from TypeDaemon's entity_ids.ts). Types only.
import type { HassIdLike, HassLooseMode } from './config.js'
import type { HassAreaIdLike, HassFloorIdLike, HassLabelIdLike } from './refs.js'
import type { EntityIdsOfDomain } from './entity-domains.js'

/**
 * Entity IDs of the user's Home Assistant, keyed by entity ID.
 *
 * Empty here; augmented (`declare module 'ha-typegen'`) by the generated `.d.ts`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassEntityIdRegistry {}

type KnownHassEntityIds = keyof HassEntityIdRegistry & string

/** All known entity IDs (any `string` until entity types have been generated) */
export type HassEntityIds = [KnownHassEntityIds] extends [never] ? string : KnownHassEntityIds

/** Known entity IDs of domain `D` (any `D.*` until entity types have been generated) */
export type HassEntityIdsOf<D extends string> = [KnownHassEntityIds] extends [never]
  ? `${D}.${string}`
  : EntityIdsOfDomain<KnownHassEntityIds, D>

/**
 * An entity ID (of domain `D`, if given) as accepted input: known IDs; in loose mode (see `HassTypegenConfig`) any
 * entity ID too (any `D.*` if `D` is given), so known IDs of another domain are still rejected.
 */
export type HassEntityIdLike<D extends string = string> = string extends D
  ? HassIdLike<HassEntityIds>
  : HassIdLike<HassEntityIdsOf<D>, `${D}.${string}`>

/** Unknown entity IDs are accepted: loose mode, or entity types not generated */
type OtherIdsAllowed = [KnownHassEntityIds] extends [never] ? true : HassLooseMode

/**
 * A record keyed by entity ID, with every known ID (and its generated docs). Other keys are accepted only in loose mode
 * or until entity types have been generated.
 */
export type HassEntityRecord<V> = {
  readonly [K in keyof HassEntityIdRegistry]: V
} & (OtherIdsAllowed extends true ? { readonly [entity_id: string]: V } : unknown)

type OneOrMany<T> = T | T[]

/**
 * A service call target (home-assistant-js-websocket's `HassServiceTarget`), accepting IDs per mode (see the `*Like`
 * types). `E` is the accepted entity IDs (eg `HassEntityIdLike<'light'>` for a service's target filter).
 */
export interface HassEntityServiceTarget<E extends string = HassEntityIdLike> {
  entity_id?: OneOrMany<E>
  device_id?: OneOrMany<string>
  area_id?: OneOrMany<HassAreaIdLike>
  floor_id?: OneOrMany<HassFloorIdLike>
  label_id?: OneOrMany<HassLabelIdLike>
}

export type HassAlarmControlPanelIds = HassEntityIdsOf<'alarm_control_panel'>
export type HassAutomationIds = HassEntityIdsOf<'automation'>
export type HassBinarySensorIds = HassEntityIdsOf<'binary_sensor'>
export type HassButtonIds = HassEntityIdsOf<'button'>
export type HassCalendarIds = HassEntityIdsOf<'calendar'>
export type HassCameraIds = HassEntityIdsOf<'camera'>
export type HassClimateIds = HassEntityIdsOf<'climate'>
export type HassCounterIds = HassEntityIdsOf<'counter'>
export type HassCoverIds = HassEntityIdsOf<'cover'>
export type HassDateIds = HassEntityIdsOf<'date'>
export type HassDateTimeIds = HassEntityIdsOf<'datetime'>
export type HassDeviceTrackerIds = HassEntityIdsOf<'device_tracker'>
export type HassEventIds = HassEntityIdsOf<'event'>
export type HassFanIds = HassEntityIdsOf<'fan'>
export type HassGroupIds = HassEntityIdsOf<'group'>
export type HassHumidifierIds = HassEntityIdsOf<'humidifier'>
export type HassImageIds = HassEntityIdsOf<'image'>
export type HassInputBooleanIds = HassEntityIdsOf<'input_boolean'>
export type HassInputButtonIds = HassEntityIdsOf<'input_button'>
export type HassInputDateTimeIds = HassEntityIdsOf<'input_datetime'>
export type HassInputNumberIds = HassEntityIdsOf<'input_number'>
export type HassInputSelectIds = HassEntityIdsOf<'input_select'>
export type HassInputTextIds = HassEntityIdsOf<'input_text'>
export type HassLawnMowerIds = HassEntityIdsOf<'lawn_mower'>
export type HassLightIds = HassEntityIdsOf<'light'>
export type HassLockIds = HassEntityIdsOf<'lock'>
export type HassMediaPlayerIds = HassEntityIdsOf<'media_player'>
export type HassNotifyIds = HassEntityIdsOf<'notify'>
export type HassNumberIds = HassEntityIdsOf<'number'>
export type HassPersonIds = HassEntityIdsOf<'person'>
export type HassRemoteIds = HassEntityIdsOf<'remote'>
export type HassSceneIds = HassEntityIdsOf<'scene'>
export type HassScheduleIds = HassEntityIdsOf<'schedule'>
export type HassScriptIds = HassEntityIdsOf<'script'>
export type HassSelectIds = HassEntityIdsOf<'select'>
export type HassSensorIds = HassEntityIdsOf<'sensor'>
export type HassSirenIds = HassEntityIdsOf<'siren'>
export type HassSunIds = HassEntityIdsOf<'sun'>
export type HassSwitchIds = HassEntityIdsOf<'switch'>
export type HassTextIds = HassEntityIdsOf<'text'>
export type HassTimeIds = HassEntityIdsOf<'time'>
export type HassTimerIds = HassEntityIdsOf<'timer'>
export type HassTodoIds = HassEntityIdsOf<'todo'>
export type HassUpdateIds = HassEntityIdsOf<'update'>
export type HassVacuumIds = HassEntityIdsOf<'vacuum'>
export type HassValveIds = HassEntityIdsOf<'valve'>
export type HassWaterHeaterIds = HassEntityIdsOf<'water_heater'>
export type HassWeatherIds = HassEntityIdsOf<'weather'>
export type HassZoneIds = HassEntityIdsOf<'zone'>
