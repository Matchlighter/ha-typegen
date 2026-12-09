// Ungenerated (empty-registry) behaviour. Checked by the root `tsc --noEmit`; the augmented registries are tested in
// test/consumer (a separate tsc project), so no augmentation can leak in here.
import type { HassServiceTarget } from 'home-assistant-js-websocket'
import type {
  HassAreaId,
  HassAreaIdLike,
  HassAreaAlias,
  HassAreaRef,
  HassAreaRefLike,
  HassEntityIdLike,
  HassEntityIds,
  HassEntityIdsOf,
  HassEntityRecord,
  HassEntityServiceTarget,
  HassFloorRef,
  HassFloorRefLike,
  HassLabelRef,
  HassLabelRefLike,
  HassLightIds,
  HassSensorIds,
  HassServiceCall,
  HassServiceData,
  HassServiceName,
  HassServiceNameLike,
  HassServiceResponse,
  HassServiceTargetOf,
  HassIntegrationEntityIds,
  HassDuration,
  HassIntegrationEntityIdLike,
  HassLooseMode,
} from '../src/index.js'

describe('empty registries (ungenerated = permissive)', () => {
  it('entity ids fall back to string / `${D}.${string}`', () => {
    expectTypeOf<HassEntityIds>().toEqualTypeOf<string>()
    expectTypeOf<HassEntityIdsOf<'light'>>().toEqualTypeOf<`light.${string}`>()
    expectTypeOf<HassLightIds>().toEqualTypeOf<`light.${string}`>()
    expectTypeOf<HassSensorIds>().toEqualTypeOf<`sensor.${string}`>()
    expectTypeOf<'whatever'>().toExtend<HassEntityIdLike>()
    expectTypeOf<HassEntityIdLike<'light'>>().toEqualTypeOf<`light.${string}`>()
  })

  it('default mode is strict, yet permissive while ungenerated', () => {
    expectTypeOf<HassLooseMode>().toEqualTypeOf<false>()
    expectTypeOf<'any.service'>().toExtend<HassServiceNameLike>()
    expectTypeOf<'whatever'>().toExtend<HassAreaRefLike>()
  })

  it('entity records accept any key', () => {
    expectTypeOf<HassEntityRecord<number>['sensor.x']>().toEqualTypeOf<number>()
  })

  it('service target accepts any ids and is a HassServiceTarget', () => {
    expectTypeOf<{ entity_id: ['a.b', 'x']; area_id: 'kitchen' }>().toExtend<HassEntityServiceTarget>()
    expectTypeOf<HassEntityServiceTarget>().toExtend<HassServiceTarget>()
  })

  it('area/floor/label ids and refs fall back to string', () => {
    expectTypeOf<HassAreaId>().toEqualTypeOf<string>()
    expectTypeOf<HassAreaIdLike>().toExtend<string>()
    expectTypeOf<HassAreaRef>().toEqualTypeOf<string>()
    expectTypeOf<HassAreaAlias>().toEqualTypeOf<string>()
    expectTypeOf<HassFloorRef>().toEqualTypeOf<string>()
    expectTypeOf<HassLabelRef>().toEqualTypeOf<string>()
    expectTypeOf<'Kitchen'>().toExtend<HassAreaRefLike>()
    expectTypeOf<'name:Ground'>().toExtend<HassFloorRefLike>()
    expectTypeOf<'id:x'>().toExtend<HassLabelRefLike>()
  })
})

describe('empty service registry (ungenerated = permissive)', () => {
  it('service names are any `domain.service`', () => {
    expectTypeOf<HassServiceName>().toEqualTypeOf<`${string}.${string}`>()
    expectTypeOf<'light.turn_on'>().toExtend<HassServiceNameLike>()
  })

  it('data is an untyped record, target the generic target, response unknown', () => {
    expectTypeOf<HassServiceData<'light.turn_on'>>().toEqualTypeOf<Record<string, unknown>>()
    expectTypeOf<HassServiceTargetOf<'light.turn_on'>>().toEqualTypeOf<HassEntityServiceTarget>()
    expectTypeOf<HassServiceResponse<'light.turn_on'>>().toBeUnknown()
  })

  it('call args: service, optional data, optional target', () => {
    expectTypeOf<['light.turn_on']>().toExtend<HassServiceCall<'light.turn_on'>>()
    expectTypeOf<['light.turn_on', { brightness: 1 }, { entity_id: 'light.x' }]>().toExtend<
      HassServiceCall<'light.turn_on'>
    >()
  })

  it('integration entity ids fall back to the domain', () => {
    expectTypeOf<HassIntegrationEntityIds<'hue', 'light'>>().toEqualTypeOf<`light.${string}`>()
    expectTypeOf<HassIntegrationEntityIds<'hue'>>().toEqualTypeOf<string>()
    expectTypeOf<HassIntegrationEntityIdLike<'hue', 'light'>>().toEqualTypeOf<`light.${string}`>()
  })

  it('duration accepts HA forms', () => {
    expectTypeOf<'00:01:00'>().toExtend<HassDuration>()
    expectTypeOf<90>().toExtend<HassDuration>()
    expectTypeOf<{ minutes: 1; seconds: 30 }>().toExtend<HassDuration>()
  })
})
