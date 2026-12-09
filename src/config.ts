// Global typing mode. Types only.

/**
 * ha-typegen settings, set by augmentation (`declare module 'ha-typegen'`): by the generated `.d.ts` (generator option
 * `loose`, CLI `--loose`) or by hand.
 *
 * - default (strict): once a registry is generated, IDs/names/refs not in it are type errors.
 * - `loose: true`: unknown strings are accepted too (known ones are still suggested), and unknown services are
 *   callable with untyped data.
 *
 * Either way, misusing a known entity/service/ref (wrong data keys, select value, entity domain, ...) is a type error,
 * and ungenerated (empty) registries accept anything.
 *
 * @example
 * declare module 'ha-typegen' {
 *   interface HassTypegenConfig {
 *     loose: true
 *   }
 * }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HassTypegenConfig {}

/** `true` if {@link HassTypegenConfig} enables loose mode */
export type HassLooseMode = HassTypegenConfig extends { loose: true } ? true : false

/** Suggests `T` but accepts any string. */
export type StringLike<T extends string> = T | (string & {})

/**
 * A known ID/name `T`, as accepted input: just `T` in strict mode; in loose mode also any `U` (known `T` still
 * suggested). `U` narrows what unknowns look like (eg `light.${string}` for a light entity), so a known value that
 * doesn't fit is still rejected.
 */
export type HassIdLike<T extends string, U extends string = string> = HassLooseMode extends true
  ? T | UnknownOf<U>
  : T

declare const unknownBrand: unique symbol

/**
 * Any `U`, without absorbing the known literals it's unioned with (so they're still suggested). Branded with an optional
 * property rather than `U & {}`, which TS reduces to `U` when `U` is a type parameter.
 */
type UnknownOf<U extends string> = U & { readonly [unknownBrand]?: never }
