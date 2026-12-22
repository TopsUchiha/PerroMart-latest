// Runs after the build: removes the framework version number from the files sent to browsers.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { version } = createRequire(import.meta.url)('next/package.json')
for (const name of readdirSync('.next/static', { recursive: true })) {
  if (!name.endsWith('.js')) continue
  const file = `.next/static/${name}`
  const code = readFileSync(file, 'utf8')
  if (code.includes(version)) writeFileSync(file, code.replaceAll(version, ''))
}
