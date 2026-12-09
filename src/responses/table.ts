/**
 * `domain.service` -> name of its curated response type (exported from `ha-typegen`, see `index.ts`). The generator
 * references these instead of `unknown`; services not listed stay `unknown`. The only place to register a response type.
 */
export const responseTypes: Readonly<Record<string, string>> = {
  'calendar.get_events': 'HassCalendarEventsResponse',
  'conversation.process': 'HassConversationProcessResponse',
  'todo.get_items': 'HassTodoItemsResponse',
  'weather.get_forecasts': 'HassWeatherForecastsResponse',
}
