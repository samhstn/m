import { assertEquals } from '@std/assert'
import M from '../lib/m.ts'

Deno.test('M.run with no args opens nvim and leaves the mr history alone', () => {
  assertEquals(M.run([]), { archive: undefined })
})

Deno.test('M.run with a file records it for mr', () => {
  assertEquals(M.run(['foo.ts']), { archive: ['foo.ts'] })
})

Deno.test('M.run with several args records them all for mr', () => {
  assertEquals(M.run(['+12', 'foo.ts']), { archive: ['+12', 'foo.ts'] })
})
