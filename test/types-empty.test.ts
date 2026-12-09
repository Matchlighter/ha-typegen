// Ungenerated (empty-registry) behaviour. Checked by the root `tsc --noEmit`; the augmented registries are tested in
// test/consumer (a separate tsc project), so no augmentation can leak in here.
import type { HassServiceTarget } from 'home-assistant-js-websocket'
import type {
  HassAreaId,
  HassAreaIdLike,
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
} from '../src/index.js'

describe('empty registries (ungenerated = permissive)', () => {
  it('entity ids fall back to string / `${D}.${string}`', () => {
    expectTypeOf<HassEntityIds>().toEqualTypeOf<string>()
    expectTypeOf<HassEntityIdsOf<'light'>>().toEqualTypeOf<`light.${string}`>()
    expectTypeOf<HassLightIds>().toEqualTypeOf<`light.${string}`>()
    expectTypeOf<HassSensorIds>().toEqualTypeOf<`sensor.${string}`>()
    expectTypeOf<'whatever'>().toExtend<HassEntityIdLike>()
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
    expectTypeOf<HassFloorRef>().toEqualTypeOf<string>()
    expectTypeOf<HassLabelRef>().toEqualTypeOf<string>()
    expectTypeOf<'Kitchen'>().toExtend<HassAreaRefLike>()
    expectTypeOf<'name:Ground'>().toExtend<HassFloorRefLike>()
    expectTypeOf<'id:x'>().toExtend<HassLabelRefLike>()
  })
})
