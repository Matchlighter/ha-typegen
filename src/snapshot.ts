// Generator input. Type-only imports: the pure generator must never pull in the fetch layer or the websocket lib runtime.
import type { HassEntityState, HassServices } from 'home-assistant-js-websocket'

export interface EntityRegistryEntry {
  entity_id: string
  /** User-set name (null if unset) */
  name: string | null
  original_name?: string | null
  platform: string
  device_id: string | null
  area_id: string | null
  labels: string[]
  disabled_by: string | null
  hidden_by: string | null
  entity_category: string | null
  icon?: string | null
  unique_id?: string
  has_entity_name?: boolean
  translation_key?: string | null
  config_entry_id?: string | null
}

export interface DeviceRegistryEntry {
  id: string
  name: string | null
  name_by_user: string | null
  area_id: string | null
  labels: string[]
  manufacturer?: string | null
  model?: string | null
  disabled_by: string | null
}

export interface AreaRegistryEntry {
  area_id: string
  name: string
  aliases: string[]
  floor_id: string | null
  labels?: string[]
  icon?: string | null
}

export interface FloorRegistryEntry {
  floor_id: string
  name: string
  aliases: string[]
  level: number | null
  icon?: string | null
}

export interface LabelRegistryEntry {
  label_id: string
  name: string
  description?: string | null
  color?: string | null
  icon?: string | null
}

/** Everything the generator needs from a live Home Assistant, as returned by its websocket API. */
export interface HassSnapshot {
  /** get_states */
  states: HassEntityState[]
  /** config/entity_registry/list */
  entities: EntityRegistryEntry[]
  /** config/device_registry/list */
  devices: DeviceRegistryEntry[]
  /** config/area_registry/list */
  areas: AreaRegistryEntry[]
  /** config/floor_registry/list */
  floors: FloorRegistryEntry[]
  /** config/label_registry/list */
  labels: LabelRegistryEntry[]
  /** get_services (raw: fields/selector/target/response included) */
  services: HassServices
}
