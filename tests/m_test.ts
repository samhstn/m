import { assertEquals } from 'https://deno.land/std@0.210.0/assert/mod.ts'
import M from '../lib/m.ts'

Deno.test('M.run with no args opens nvim and leaves the mr history alone', () => {
  assertEquals(M.run([]), ['', undefined])
})

Deno.test('M.run with a file records it for mr', () => {
  assertEquals(M.run(['foo.ts']), ['foo.ts', ['foo.ts']])
})

Deno.test('M.run with several args records them all for mr', () => {
  assertEquals(M.run(['+12', 'foo.ts']), ['+12 foo.ts', ['+12', 'foo.ts']])
})
