// Publish only the built files. Use a private temporary index to leave the
// developer's checked-out branch, working tree and staging area untouched.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, rmdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function git(args, env = process.env) {
  return execFileSync('git', args, { encoding: 'utf8', env }).trim()
}

if (git(['status', '--porcelain'])) throw new Error('Simpan perubahan di Git sebelum rilis.')
if (!existsSync('dist/sw.js')) throw new Error('Jalankan npm run build terlebih dahulu.')
const folder = mkdtempSync(join(tmpdir(), 'softron-pages-'))
const index = join(folder, 'index')
const env = { ...process.env, GIT_INDEX_FILE: index }
try {
  const old = git(['ls-remote', '--heads', 'origin', 'gh-pages']).split(/\s/)[0]
  if (old) git(['fetch', 'origin', 'refs/heads/gh-pages'])
  git(['read-tree', '--empty'], env)
  git(['add', '--force', '--', 'dist'], env)
  const tree = git(['write-tree', '--prefix=dist/'], env)
  const release = 'Deploy Softron ' + git(['rev-parse', '--short', 'HEAD'])
  const commit = git(['commit-tree', tree, ...(old ? ['-p', old] : []), '-m', release], env)
  git(['push', 'origin', commit + ':refs/heads/gh-pages'])
  console.log(release)
} finally {
  rmSync(index, { force: true })
  rmdirSync(folder)
}
