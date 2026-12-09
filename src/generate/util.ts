/** String comparator by code point (locale-independent, so output order is stable across machines) */
export const byCodePoint = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

/** Map of `items` keyed by `key` */
export const byId = <T>(items: readonly T[], key: (item: T) => string): Map<string, T> =>
  new Map(items.map((item) => [key(item), item]))
