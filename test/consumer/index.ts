// Type-only consumer: resolves the package by self-reference through `exports` (needs a prior build).
import type {} from 'ha-typegen'
import { generate } from 'ha-typegen/generate'
import { fetchSnapshot } from 'ha-typegen/fetch'

export const _: [typeof generate, typeof fetchSnapshot] = [generate, fetchSnapshot]
