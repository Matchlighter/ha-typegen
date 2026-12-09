// Type-only consumer: resolves the package by self-reference through `exports` (needs a prior build).
import type {} from 'ha-typegen'
import { generate } from 'ha-typegen/generate'
import { fetchSnapshot, generate as fetchAndGenerate, type HassSource } from 'ha-typegen/fetch'

export const _: [typeof generate, typeof fetchSnapshot, typeof fetchAndGenerate] = [
  generate,
  fetchSnapshot,
  fetchAndGenerate,
]
export type Source = HassSource
