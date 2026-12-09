#!/usr/bin/env node
import { writeFile } from 'node:fs/promises'
import { run } from './cli-run.js'
import { fetchSnapshot } from './fetch/index.js'

process.exitCode = await run(process.argv.slice(2), process.env, {
  fetchSnapshot,
  writeFile: (path, content) => writeFile(path, content, 'utf8'),
  stdout: (s) => process.stdout.write(s),
  stderr: (s) => process.stderr.write(s),
})
