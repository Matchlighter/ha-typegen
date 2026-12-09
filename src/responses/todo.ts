// Curated from Home Assistant core todo.get_items (tag 2026.12.2):
//   homeassistant/components/todo/services.py
//   homeassistant/components/todo/entity.py
//   homeassistant/components/todo/const.py
// Hand-maintained: re-sync against newer HA releases when response shapes change.
import type { HassEntityIdsOf } from '../entities.js'

/** One to-do item as returned by `todo.get_items` (unset fields are omitted; dates are ISO 8601) */
export interface HassTodoItem {
  summary?: string
  uid?: string
  status?: 'needs_action' | 'completed'
  /** A date (`YYYY-MM-DD`) or datetime */
  due?: string
  description?: string
  /** Datetime the item was completed */
  completed?: string
}

/** Response of `todo.get_items`, keyed by the targeted to-do list entities */
export type HassTodoItemsResponse = {
  [E in HassEntityIdsOf<'todo'>]?: { items: HassTodoItem[] }
}
