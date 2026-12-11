// Root export: the types, plus RegistryRefIndex to resolve refs at runtime. Generated `.d.ts` files `declare module 'ha-typegen'` to fill the registries.
export type {
  AreaRegistryEntry,
  DeviceRegistryEntry,
  EntityRegistryEntry,
  FloorRegistryEntry,
  HassSnapshot,
  LabelRegistryEntry,
} from './snapshot.js'
export type * from './config.js'
export type * from './entities.js'
export type * from './refs.js'
export type * from './services.js'
export type * from './responses/index.js'
export { RegistryRefIndex } from './ref-index.js'
export type { RegistryRefEntry } from './ref-index.js'
