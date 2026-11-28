import { assertEquals } from 'https://deno.land/std@0.210.0/assert/mod.ts'
import { absoluteArgs, absolutePath } from '../lib/paths.ts'

Deno.test('absolutePath resolves a relative file against cwd', () => {
  assertEquals(absolutePath('/proj', 'sub/a.txt'), '/proj/sub/a.txt')
  assertEquals(absolutePath('/proj/', 'a.txt'), '/proj/a.txt')
})

Deno.test('absolutePath normalises . and .. segments', () => {
  assertEquals(absolutePath('/proj/sub', './a.txt'), '/proj/sub/a.txt')
  assertEquals(absolutePath('/proj/sub', '../a.txt'), '/proj/a.txt')
  assertEquals(absolutePath('/proj', 'x//./y/../z.txt'), '/proj/x/z.txt')
  assertEquals(absolutePath('/', '../a.txt'), '/a.txt')
})

Deno.test('absolutePath keeps absolute files', () => {
  assertEquals(absolutePath('/proj', '/etc/hosts'), '/etc/hosts')
  assertEquals(absolutePath('/proj', '/etc/../etc/hosts'), '/etc/hosts')
})

Deno.test('absoluteArgs resolves file args and leaves +N and flags alone', () => {
  assertEquals(
    absoluteArgs('/proj/sub', ['+12', 'a.txt', '-O', '../b.txt', '/abs/c.txt']),
    ['+12', '/proj/sub/a.txt', '-O', '/proj/b.txt', '/abs/c.txt']
  )
  assertEquals(absoluteArgs('/proj', []), [])
})
