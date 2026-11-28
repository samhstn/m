import { assertEquals, assertThrows } from '@std/assert'
import { parseArgs } from '../lib/mg_args.ts'

const fixedSmart = ['--fixed-strings', '--smart-case']
const fixedCase = ['--fixed-strings', '--case-sensitive']

Deno.test('parseArgs: no flags', () => {
  assertEquals(parseArgs(['foo']), { filesOnly: false, rgArgs: [...fixedSmart, '--json', 'foo'] })
})

Deno.test('parseArgs: passes directories through', () => {
  assertEquals(parseArgs(['foo', 'a', 'b']), {
    filesOnly: false,
    rgArgs: [...fixedSmart, '--json', 'foo', 'a', 'b']
  })
})

Deno.test('parseArgs: -c is case sensitive', () => {
  assertEquals(parseArgs(['-c', 'foo']), {
    filesOnly: false,
    rgArgs: [...fixedCase, '--json', 'foo']
  })
})

Deno.test('parseArgs: -l only lists files', () => {
  assertEquals(parseArgs(['-l', 'foo']), {
    filesOnly: true,
    rgArgs: [...fixedSmart, '--files-with-matches', 'foo']
  })
})

Deno.test('parseArgs: -E is a regex search', () => {
  assertEquals(parseArgs(['-E', 'fo+']), { filesOnly: false, rgArgs: ['--json', 'fo+'] })
})

Deno.test('parseArgs: -c -l, -cl and -l -c are identical', () => {
  const expected = { filesOnly: true, rgArgs: [...fixedCase, '--files-with-matches', 'foo'] }
  assertEquals(parseArgs(['-c', '-l', 'foo']), expected)
  assertEquals(parseArgs(['-cl', 'foo']), expected)
  assertEquals(parseArgs(['-l', '-c', 'foo']), expected)
  assertEquals(parseArgs(['-lc', 'foo']), expected)
})

Deno.test('parseArgs: all flags, grouped or separate', () => {
  const expected = { filesOnly: true, rgArgs: ['--files-with-matches', 'fo+'] }
  assertEquals(parseArgs(['-clE', 'fo+']), expected)
  assertEquals(parseArgs(['-E', '-c', '-l', 'fo+']), expected)
  assertEquals(parseArgs(['-E', '-lc', 'fo+']), expected)
})

Deno.test('parseArgs: -- lets the pattern start with -', () => {
  assertEquals(parseArgs(['--', '-foo']), {
    filesOnly: false,
    rgArgs: [...fixedSmart, '--json', '--', '-foo']
  })
  assertEquals(parseArgs(['-c', '--', '-foo', 'dir']), {
    filesOnly: false,
    rgArgs: [...fixedCase, '--json', '--', '-foo', 'dir']
  })
})

Deno.test('parseArgs: stops at the first non-flag argument', () => {
  assertEquals(parseArgs(['foo', '-c']), {
    filesOnly: false,
    rgArgs: [...fixedSmart, '--json', 'foo', '-c']
  })
  assertEquals(parseArgs(['-']), { filesOnly: false, rgArgs: [...fixedSmart, '--json', '-'] })
})

Deno.test('parseArgs: rejects unknown flags', () => {
  assertThrows(() => parseArgs(['-x', 'foo']))
  assertThrows(() => parseArgs(['-cx', 'foo']))
  assertThrows(() => parseArgs(['-foo']))
})
