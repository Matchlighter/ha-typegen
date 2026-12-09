/** Output of a generator section */
export interface Section {
  /** Lines (unindented) of interface declarations to place inside `declare module "ha-typegen"` */
  lines: string[]
  /** `ha-typegen` types the lines reference (imported at the top level: augmentations can't see the module's exports) */
  imports?: string[]
}
