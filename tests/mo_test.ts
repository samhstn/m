import { assertEquals, assertThrows } from '@std/assert'
import Mo from '../lib/mo.ts'

// results as mf or mg -l leave them: files with no line numbers
const files = [{ file: '/p/a.ts' }, { file: '/p/b.ts' }, { file: '/p/c.ts' }, { file: '/p/d.ts' }]

Deno.test('mo 3,1 opens the selected files in the order typed', () => {
  assertEquals(Mo.run(['3,1'], files).archive, ['/p/c.ts', '/p/a.ts'])
})

Deno.test('mo 1,2-4 selects an inclusive range', () => {
  assertEquals(Mo.run(['1,2-4'], files).archive, ['/p/a.ts', '/p/b.ts', '/p/c.ts', '/p/d.ts'])
})

Deno.test('mo 3,1-3 drops repeats, keeping the first occurrence', () => {
  assertEquals(Mo.run(['3,1-3'], files).archive, ['/p/c.ts', '/p/a.ts', '/p/b.ts'])
})

Deno.test('mo rejects a malformed or reversed selection, naming the bad item', () => {
  const bad: [string, string][] = [
    ['5-3', "bad selection '5-3'"],
    ['1,,2', "bad selection ''"],
    ['1-', "bad selection '1-'"],
    ['-3', "bad selection '-3'"],
    ['a', "bad selection 'a'"],
    ['1,2x', "bad selection '2x'"],
    ['1-2-3', "bad selection '1-2-3'"]
  ]
  for (const [spec, message] of bad) {
    assertThrows(() => Mo.run([spec], files), Error, message)
  }
})

Deno.test('mo rejects a selection past the end of the results', () => {
  assertThrows(() => Mo.run(['1,3-5'], files), Error, 'no result 5 (last search had 4)')
})

// results as mg leaves them: each match has a line number
const matches = [{ file: '/p/a.ts', n: 3 }, { file: '/p/a.ts', n: 9 }, { file: '/p/b.ts', n: 5 }]

Deno.test('mo with several matches opens them as a quickfix list, in the order typed', () => {
  assertEquals(Mo.run(['3,1-2,1'], matches).archive, [
    '-c',
    "call setqflist([{'filename': '/p/b.ts', 'lnum': 5}, {'filename': '/p/a.ts', 'lnum': 3}, {'filename': '/p/a.ts', 'lnum': 9}])",
    '-c',
    'cfirst'
  ])
})

Deno.test("mo quickfix escapes ' in paths and puts line-less results at line 1", () => {
  const mixed = [{ file: "/p/it's here.ts", n: 7 }, { file: '/p/notes.md' }]
  assertEquals(Mo.run(['1-2'], mixed).archive, [
    '-c',
    "call setqflist([{'filename': '/p/it''s here.ts', 'lnum': 7}, {'filename': '/p/notes.md', 'lnum': 1}])",
    '-c',
    'cfirst'
  ])
})

Deno.test('mo 2-2 or 2,2 is a single result and jumps to its line, as mo 2 does', () => {
  for (const spec of ['2', '2-2', '2,2']) {
    assertEquals(Mo.run([spec], matches).archive, ['+9', '/p/a.ts'])
  }
})
