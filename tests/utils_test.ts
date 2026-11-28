import { assertEquals } from 'https://deno.land/std@0.210.0/assert/mod.ts'
import { formatLine } from '../lib/utils.ts'

Deno.test('formatLine', () => {
  const input = [
    {
      file: "m.zsh",
      n: 23,
      match: "    mo opens in vim all of the last files returned from mg",
      submatches: [ { start: 28, end: 30 } ]
    },
    {
      file: "m.zsh",
      n: 24,
      match: "    mo n (where n is an integer) opens in vim the nth mg match",
      submatches: [ { start: 11, end: 13 }, { start: 47, end: 49 } ]
    }
  ]
  const expected = [
    '  1\tm.zsh:    mo opens in vim all of t\x1b[38;5;136mhe\x1b[0m last files returned from mg',
    '  2\tm.zsh:    mo n (w\x1b[38;5;136mhe\x1b[0mre n is an integer) opens in vim t\x1b[38;5;136mhe\x1b[0m nth mg match',
  ]
  assertEquals(input.map(formatLine), expected)
});

Deno.test('formatLine treats submatch offsets as UTF-8 bytes', () => {
  // offsets below are taken from real `rg --json` output
  const input = [
    {
      file: 'a.txt',
      n: 1,
      match: 'café needle here',
      submatches: [ { start: 6, end: 12 } ]
    },
    {
      file: 'b.txt',
      n: 1,
      match: '🎉 needle 👍🏽 ünïcödé needle end',
      submatches: [ { start: 5, end: 11 }, { start: 33, end: 39 } ]
    },
    {
      file: 'c.txt',
      n: 1,
      match: 'a ñandú b',
      submatches: [ { start: 2, end: 9 } ]
    }
  ]
  const expected = [
    '  1\ta.txt:café \x1b[38;5;136mneedle\x1b[0m here',
    '  2\tb.txt:🎉 \x1b[38;5;136mneedle\x1b[0m 👍🏽 ünïcödé \x1b[38;5;136mneedle\x1b[0m end',
    '  3\tc.txt:a \x1b[38;5;136mñandú\x1b[0m b',
  ]
  assertEquals(input.map(formatLine), expected)
})
