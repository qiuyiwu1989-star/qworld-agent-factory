import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { audit, differences } from '../src/check.js'
import { cases, roster, auditEvents } from '../examples/team.js'
test('all public demo events use synthetic IDs, with one handoff and two distinct status updates', () => {
  const names = new Set(roster.map((r) => r[0]))
  for (const events of cases) {
    assert.deepEqual(
      events.map((e) => e.status),
      ['open', 'claimed', 'done'],
    )
    assert.equal(new Set(events.map((e) => e.task)).size, 1)
    for (const e of events) {
      assert.match(e.task, /^DEMO-\d{3}$/)
      assert.ok(names.has(e.agent) && names.has(e.to))
      assert.ok(Number.isFinite(Date.parse(e.ts)))
    }
  }
})
test('shared inbox stays distinct from the author of the last update', () => {
  const result = audit([...auditEvents].reverse())
  assert.deepEqual(result.counts, [4, 4, 1, 1])
  assert.match(result.report, /DEMO-004/)
  assert.throws(() => audit([auditEvents.at(-1)]))
  assert.throws(() => audit([auditEvents[0], auditEvents[0]]))
})
test('directory changes reflect metadata and ignore unchanged entries', () => {
  const a = { size: 20, lastModified: 30 },
    b = { ...a, size: 21 }
  const before = new Map([
    ['first', a],
    ['second', b],
    ['removed', a],
  ])
  const after = new Map([
    ['first', { ...a }],
    ['second', a],
    ['new', b],
  ])
  assert.deepEqual(
    differences(before, after).map((e) => e.slice(0, 2)),
    [
      ['second', '更新'],
      ['new', '新增'],
      ['removed', '移出'],
    ],
  )
  assert.deepEqual(differences(before, before), [])
})
test('the offline build contains the demo and its license without local machine paths', () => {
  const body = readFileSync('dist/index.html', 'utf8')
  assert.match(body, /DEMO-/)
  assert.match(body, /three\.js authors/)
  assert.doesNotMatch(body, /\/Users\/[^/]+\/|file:\/\/\/|__JS__|__CSS__|__PAPER__|__FACES__/)
})
