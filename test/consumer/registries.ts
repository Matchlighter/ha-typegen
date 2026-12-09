// Shared registry augmentation (as a generated `.d.ts` would write it), included by both the strict (tsconfig.json) and
// loose (tsconfig.loose.json) consumer projects.
import type {
  HassEntityIdLike,
  HassEntityServiceTarget,
  HassIntegrationEntityIdLike,
  StringLike,
} from 'ha-typegen'

declare module 'ha-typegen' {
  interface HassEntityIdRegistry {
    'light.kitchen': true
    'light.office': true
    'sensor.temp': true
  }
  interface HassAreaRegistry {
    kitchen: { name: 'Kitchen'; aliases: ['Cookhouse'] }
    living_room: { name: 'Living Room' }
  }
  interface HassFloorRegistry {
    ground: { name: 'Ground Floor' }
  }
  interface HassLabelRegistry {
    wt_default: { name: 'wt-secondary'; color: 'red' }
  }
  interface HassIntegrationEntityRegistry {
    hue: 'light.kitchen' | 'sensor.temp'
  }
  interface HassServiceRegistry {
    'light.turn_on': {
      data: { brightness?: number; flash?: 'long' | 'short'; effect?: StringLike<'rainbow'> }
      target: HassEntityServiceTarget<HassEntityIdLike<'light'>>
    }
    'weather.get_forecasts': {
      data: { type: 'daily' | 'hourly' }
      target: HassEntityServiceTarget<HassEntityIdLike<'weather'>>
      response: unknown
    }
    'notify.send': {
      data: {
        message: string
        target?: HassIntegrationEntityIdLike<'hue', 'light'>[]
        sensor?: HassEntityIdLike<'sensor'>
      }
    }
  }
}
