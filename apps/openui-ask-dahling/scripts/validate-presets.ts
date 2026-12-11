// Parses every canned OpenUI Lang program against the installed
// openuiLibrary schema and fails if any program has parse errors,
// unresolved references, or orphaned statements.
//
// Run with: bun run check:presets

import { createParser } from '@openuidev/react-lang'
import { openuiLibrary } from '@openuidev/react-ui/genui-lib'

import { FALLBACK_LANG, FOLLOWUPS, PRESETS } from '../src/lib/presets'

const schema = openuiLibrary.toJSONSchema()
const parser = createParser(schema, openuiLibrary.root)

const programs: Array<{ name: string; lang: string }> = [
  ...PRESETS.map((p) => ({ name: `preset:${p.id}`, lang: p.lang })),
  ...Object.entries(FOLLOWUPS).map(([k, lang]) => ({ name: `followup:${k}`, lang })),
  { name: 'fallback', lang: FALLBACK_LANG },
]

let failed = false

for (const { name, lang } of programs) {
  const result = parser.parse(lang)
  const { errors, unresolved, orphaned, incomplete } = result.meta
  const problems: string[] = []
  if (errors.length > 0) {
    problems.push(...errors.map((e) => `  [${e.code}] ${e.message ?? ''} ${JSON.stringify(e).slice(0, 220)}`))
  }
  if (unresolved.length > 0) problems.push(`  unresolved refs: ${unresolved.join(', ')}`)
  if (orphaned.length > 0) problems.push(`  orphaned statements: ${orphaned.join(', ')}`)
  if (incomplete) problems.push('  parse incomplete')
  if (!result.root) problems.push('  no root element')
  if (problems.length > 0) {
    failed = true
    console.error(`FAIL ${name}`)
    for (const p of problems) console.error(p)
  } else {
    console.log(`ok   ${name} (${result.meta.statementCount} statements)`)
  }
}

if (failed) process.exit(1)
console.log(`\nAll ${programs.length} programs valid.`)
