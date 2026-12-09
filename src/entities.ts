// Entity ID registry + helpers (ported from TypeDaemon's entity_ids.ts). Types only.
import type { HassAreaIdLike, HassFloorIdLike, HassLabelIdLike, StringLike } from './refs.js'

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
  : Extract<KnownHassEntityIds, `${D}.${string}`>

/** An entity ID; known IDs are suggested, but any string is accepted (eg for entities excluded from generation) */
export type HassEntityIdLike = StringLike<HassEntityIds>

/** A record keyed by entity ID. Known IDs are suggested (with their generated docs), but any string may be used */
export type HassEntityRecord<V> = { readonly [K in keyof HassEntityIdRegistry]: V } & {
  readonly [entity_id: string]: V
}

type OneOrMany<T> = T | T[]

/**
 * A service call target (home-assistant-js-websocket's `HassServiceTarget`), with known IDs suggested.
 * `E` narrows the suggested entity IDs (eg a service's target filter).
 */
export interface HassEntityServiceTarget<E extends string = HassEntityIds> {
  entity_id?: OneOrMany<StringLike<E>>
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
