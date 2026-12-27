import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(file => file.isFile() && file.name !== 'sw.js')
  .map(file => join(file.parentPath, file.name).replaceAll('\\', '/').slice(5)).sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(await readFile(join('dist', file)))
const version = hash.digest('hex').slice(0, 14)
const worker = await readFile('tools/worker.js', 'utf8')
await writeFile('dist/sw.js', `const VERSION = '${version}'\nconst FILES = ${JSON.stringify(files)}\n${worker}`)
await writeFile('dist/.nojekyll', '')
