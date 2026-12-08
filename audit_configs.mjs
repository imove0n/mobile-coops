/**
 * Dump every configuration the UI can reach, with the exact part list the
 * app would show, for blender/audit.py to collide-test.
 *
 *   node audit_configs.mjs            writes shots/configs.json
 *
 * It runs the app's OWN resolver rather than restating the rules, because a
 * second copy of them here would drift from the one that ships, and the
 * audit would then be checking a coop nobody can order.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

// Forward slashes all the way through. join() would hand back backslashes,
// and a backslash inside the generated import string below is an escape
// rather than a separator - esbuild then sees one mangled word and cannot
// resolve it.
const ROOT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops'
const APP = ROOT + '/configurator'
const OUT = ROOT + '/shots'
mkdirSync(OUT, { recursive: true })

const entry = OUT + '/_enumerate.ts'
const bundle = OUT + '/_enumerate.mjs'
writeFileSync(
  entry,
  `
import { PACKS, RUNNING, OPTIONS } from '${APP}/src/logic/catalogue'
import { resolveParts, cutaway } from '${APP}/src/logic/resolve'
const ids = OPTIONS.map((o) => o.id)
const out = []
for (let mask = 0; mask < 1 << ids.length; mask++) {
  const options = ids.filter((_, i) => mask & (1 << i))
  for (const pack of PACKS)
    for (const run of RUNNING) {
      const r = resolveParts({ pack: pack.id, running: run.id, options }, 0.17)
      out.push({
        name: pack.id + '.' + run.id + (options.length ? '.' + options.join('-') : ''),
        running: run.id,
        lift: r.lift,
        parts: r.parts,
        inside: cutaway(r.parts, true),
      })
    }
}
console.log(JSON.stringify({ options: ids, configs: out }))
`,
)

try {
  // esbuild's own API, not its .bin shim: node cannot spawn a .cmd without a
  // shell on Windows, and `shell: true` would put these paths through cmd's
  // quoting rules for no benefit.
  const esbuild = createRequire(join(APP, 'package.json'))('esbuild')
  esbuild.buildSync({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    platform: 'node',
    logLevel: 'error',
    outfile: bundle,
  })
  const json = execFileSync(process.execPath, [bundle], {
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  })
  writeFileSync(OUT + '/configs.json', json)
  const d = JSON.parse(json)
  const distinct = new Set(d.configs.map((c) => c.parts.join())).size
  console.log(`${d.configs.length} configurations, ${distinct} distinct part sets`)
  console.log('->', OUT + '/configs.json')
} finally {
  for (const f of [entry, bundle]) rmSync(f, { force: true })
}
