import { assertEquals, assertRejects } from 'https://deno.land/std@0.210.0/assert/mod.ts'
import { readArchiveFile, writeArchiveFile } from '../lib/archive_file.ts'

Deno.test('readArchiveFile returns [] when the file does not exist', async () => {
  const readTextFile = () => Promise.reject(new Deno.errors.NotFound('no such file'))
  assertEquals(await readArchiveFile('/home/.m-archive/mr.json', { readTextFile }), [])
})

Deno.test('readArchiveFile parses the file contents', async () => {
  const readTextFile = () => Promise.resolve('["+3","m.zsh"]')
  assertEquals(await readArchiveFile('/home/.m-archive/mr.json', { readTextFile }), ['+3', 'm.zsh'])
})

Deno.test('readArchiveFile surfaces errors other than NotFound', async () => {
  const readTextFile = () => Promise.reject(new Deno.errors.PermissionDenied('denied'))
  await assertRejects(
    () => readArchiveFile('/home/.m-archive/mr.json', { readTextFile }),
    Deno.errors.PermissionDenied
  )
})

Deno.test('readArchiveFile surfaces corrupt JSON', async () => {
  const readTextFile = () => Promise.resolve('not json')
  await assertRejects(
    () => readArchiveFile('/home/.m-archive/mr.json', { readTextFile }),
    SyntaxError
  )
})

Deno.test('writeArchiveFile creates the archive directory before writing', async () => {
  const calls: unknown[][] = []
  const fs = {
    mkdir: (path: string, options: { recursive: boolean }) => {
      calls.push(['mkdir', path, options])
      return Promise.resolve()
    },
    writeTextFile: (path: string, data: string) => {
      calls.push(['writeTextFile', path, data])
      return Promise.resolve()
    }
  }
  await writeArchiveFile('/home/.m-archive/mo.json', [{ file: 'm.zsh', n: 3 }], fs)
  assertEquals(calls, [
    ['mkdir', '/home/.m-archive', { recursive: true }],
    ['writeTextFile', '/home/.m-archive/mo.json', '[{"file":"m.zsh","n":3}]']
  ])
})
