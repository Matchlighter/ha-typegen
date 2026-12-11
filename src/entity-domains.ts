// Entity IDs by domain (internal: not re-exported from the root). Types only.

type DomainOf<I extends string> = I extends `${infer D}.${string}` ? D : never

/** `Ids` grouped by domain, in one pass (keys mapped to the same domain merge into a union) */
type EntityIdsByDomain<Ids extends string> = { [I in Ids as DomainOf<I>]: I }

/**
 * The IDs of domain `D` among `Ids` (= `Extract<Ids, `${D}.${string}`>`), by lookup in {@link EntityIdsByDomain}. Not
 * `Extract`: inferring `D` from an expected union of IDs (eg `<D>(id: string) => HassEntityIdLike<D>` passed where a
 * `HassEntityIdLike` is expected) matched every expected ID against every ID: quadratic, minutes on a 2k-ID house
 * (htg-8lq). `D` is inferred only from the never-taken first branch (`${never}.${string}` is `never` anyway), one
 * linear pass over the expected IDs: still inferable from an ID (`'light.x'` → `'light'`), and the lookup is `NoInfer`
 * (inferring through it cost ~1 s per call on 2k IDs).
 */
export type EntityIdsOfDomain<Ids extends string, D extends string> = [D] extends [never]
  ? `${D}.${string}`
  : NoInfer<EntityIdsByDomain<Ids>[D & keyof EntityIdsByDomain<Ids>]>
