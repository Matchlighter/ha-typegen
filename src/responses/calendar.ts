// Curated from Home Assistant core calendar.get_events (tag 2026.12.2):
//   homeassistant/components/calendar/services.py
//   homeassistant/components/calendar/const.py
//   homeassistant/components/calendar/helper.py
//   homeassistant/components/calendar/entity.py
// Hand-maintained: re-sync against newer HA releases when response shapes change.
import type { HassEntityIdsOf } from '../entities.js'

/**
 * One event as listed by `calendar.get_events` (only the `LIST_EVENT_FIELDS`; unset fields are omitted). `start` and
 * `end` are ISO 8601: a date (`YYYY-MM-DD`) for all-day events, else a datetime.
 */
export interface HassCalendarEvent {
  start: string
  end: string
  summary: string
  description?: string
  location?: string
  /** `str()` of HA's `CalendarEventStatus` */
  status?: string
}

/** Response of `calendar.get_events`, keyed by the targeted calendar entities */
export type HassCalendarEventsResponse = {
  [E in HassEntityIdsOf<'calendar'>]?: { events: HassCalendarEvent[] }
}
