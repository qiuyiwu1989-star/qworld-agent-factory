export function audit(events) {
  const map = new Map()
  for (const e of [...events].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))) {
    if (!e.task) continue
    if (e.kind === 'handoff') {
      if (map.has(e.task)) throw Error('开单重复')
      map.set(e.task, { id: e.task, from: e.agent, to: e.to })
    } else if (e.status) {
      const row = map.get(e.task)
      if (!row) throw Error('缺少原始工单')
      row.last = e.agent
    }
  }
  const rows = Array.from(map.values()),
    follow = rows.filter((o) => o.last)
  const diff = follow.filter((o) => o.to !== o.last),
    third = diff.filter((o) => o.from !== o.last)
  const counts = [rows.length, follow.length, diff.length, third.length]
  const report = [
    '# QWorld · 工单地址复核',
    '本报告基于虚构工单，按最后一次状态回报的署名与原收件地址对照。',
    '共 ' +
      counts[0] +
      ' 张工单，' +
      counts[1] +
      ' 张有回报。其中 ' +
      counts[2] +
      ' 张与原收件地址不同，' +
      counts[3] +
      ' 张也与原发件地址不同。仅凭地址不能判断是否转派。',
    '',
    '| 工单 | 发件 | 原收件 | 最后回报 |',
    '|---|---|---|---|',
    ...diff.map((r) => '| ' + [r.id, r.from, r.to, r.last].join(' | ') + ' |'),
  ].join('\n')
  return { counts, report }
}
export function differences(prev, next) {
  const changes = []
  for (const [name, b] of next) {
    const a = prev.get(name)
    if (!a) changes.push([name, '新增', b])
    else if (a.size !== b.size || a.lastModified !== b.lastModified) changes.push([name, '更新', b])
  }
  for (const [name, a] of prev) if (!next.has(name)) changes.push([name, '移出', a])
  return changes
}
