// Augmented registries, through the package name exactly as a generated `.d.ts` does it. Separate tsc project from the
// root (where the empty-registry tests live), so this augmentation can't leak into those.
import { expectTypeOf } from 'vitest'
import type {
  HassAreaId,
  HassAreaIdLike,
  HassAreaName,
  HassAreaRef,
  HassAreaRefLike,
  HassEntityIdLike,
  HassEntityIds,
  HassEntityIdsOf,
  HassEntityRecord,
  HassEntityServiceTarget,
  HassFloorRef,
  HassLabelRef,
  HassLightIds,
  HassSwitchIds,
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
}

// Entities: strict types narrow to known IDs; *Like still accepts any string.
expectTypeOf<HassEntityIds>().toEqualTypeOf<'light.kitchen' | 'light.office' | 'sensor.temp'>()
expectTypeOf<HassEntityIdsOf<'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassLightIds>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassSwitchIds>().toBeNever()
expectTypeOf<'light.typo'>().not.toExtend<HassEntityIds>()
expectTypeOf<'light.typo'>().toExtend<HassEntityIdLike>()
expectTypeOf<HassEntityRecord<number>['light.kitchen']>().toEqualTypeOf<number>()

// Refs: id, name, `id:<id>`, `name:<name>`; aliases and extra fields don't leak in.
expectTypeOf<HassAreaId>().toEqualTypeOf<'kitchen' | 'living_room'>()
expectTypeOf<HassAreaName>().toEqualTypeOf<'Kitchen' | 'Living Room'>()
expectTypeOf<HassAreaRef>().toEqualTypeOf<
  | 'kitchen'
  | 'living_room'
  | 'Kitchen'
  | 'Living Room'
  | 'id:kitchen'
  | 'id:living_room'
  | 'name:Kitchen'
  | 'name:Living Room'
>()
expectTypeOf<'Cookhouse'>().not.toExtend<HassAreaRef>()
expectTypeOf<'id:Kitchen'>().not.toExtend<HassAreaRef>()
expectTypeOf<'Cookhouse'>().toExtend<HassAreaRefLike>()
expectTypeOf<'nope'>().toExtend<HassAreaIdLike>()
expectTypeOf<HassFloorRef>().toEqualTypeOf<'ground' | 'Ground Floor' | 'id:ground' | 'name:Ground Floor'>()
expectTypeOf<HassLabelRef>().toEqualTypeOf<
  'wt_default' | 'wt-secondary' | 'id:wt_default' | 'name:wt-secondary'
>()

// Service target: suggests known IDs, still permissive.
expectTypeOf<{
  entity_id: ['light.kitchen', 'light.other']
  area_id: 'kitchen'
  floor_id: 'x'
}>().toExtend<HassEntityServiceTarget>()
