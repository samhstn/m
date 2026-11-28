import { assertEquals, assertThrows } from 'https://deno.land/std@0.210.0/assert/mod.ts'
import { errorMessage, nvimArgs } from '../lib/contract.ts'
import Mo from '../lib/mo.ts'

Deno.test('nvimArgs separates arguments with NUL and keeps spaces', () => {
  assertEquals(nvimArgs(['+3', 'sub/my file.txt']), '+3\0sub/my file.txt')
})

Deno.test('nvimArgs with no arguments is empty', () => {
  assertEquals(nvimArgs([]), '')
})

Deno.test('errorMessage handles thrown strings and Errors', () => {
  assertEquals(errorMessage('boom'), 'boom')
  assertEquals(errorMessage(new Error('bang')), 'bang')
})

Deno.test('Mo.run keeps a file with spaces as one argument', () => {
  const archive = [{ file: 'sub/my file.txt', n: 3 }, { file: 'a.txt' }]
  assertEquals(Mo.run(['1'], archive)[1], ['+3', 'sub/my file.txt'])
  assertEquals(Mo.run(['2'], archive)[1], ['a.txt'])
  assertEquals(Mo.run([], archive)[1], ['sub/my file.txt', 'a.txt'])
})

Deno.test('Mo.run out of range throws a one-line message', () => {
  const archive = [{ file: 'a.txt' }]
  for (const n of ['0', '2', '50']) {
    assertThrows(() => Mo.run([n], archive), Error, `no result ${n}`)
  }
})
