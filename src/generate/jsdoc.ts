/** Lines of an indented (4 spaces) JSDoc block from text lines; comment terminators are escaped. Empty input = no block. */
export function jsdocLines(docs: string[]): string[] {
  if (!docs.length) return []
  return ['    /**', ...docs.map((d) => `     * ${d.replaceAll('*/', '*\\/')}`.trimEnd()), '     */']
}
