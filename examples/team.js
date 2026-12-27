// All identities, handoffs and timestamps in this module are fictional.
export const roster = [
  ['pico', 'Pico', 'planner', 0, 0x1aabff],
  ['rollo', 'Rollo', 'reviewer', 2, 0x5059ee],
  ['ember', 'Ember', 'builder', 1, 0xff701a],
]
export const examples = [
  {
    name: '星港导览',
    title: '星港导览 · 路线选择器',
    owner: 'pico',
    worker: 'ember',
    day: 1,
    request: '请做一个星港导览小样。游客要能比较两条漫游路线，在手机上也能看清途经站点。',
    claim: '我来做路线切换、途经站点和预计时长。',
    result: '两条路线都能切换了。请看看是否要把短途路线作为默认选项。',
    refs: ['index.html', 'SPEC.md'],
    badge: '等你看样',
    question: '默认展示短途路线还是完整路线？',
    hint: '打开样稿切换两条路线，再写下你的选择。',
    card: ['星港导览', '路线样稿'],
  },
  {
    name: '灯光测试',
    title: '信标灯光 · 模式测试',
    owner: 'ember',
    worker: 'pico',
    day: 2,
    request: '检查五个信标的日间和夜间模式。把未通过的检查写入测试说明。',
    claim: '将逐个比对亮度、图标和文字提示。',
    result: '五个信标中有四个通过。南码头在夜间模式中缺少文字提示。',
    refs: ['beacon-check.md'],
    badge: '需要修改',
    question: '南码头缺少夜间文字提示。',
    hint: '工单里有问题描述，尚未提供修复版本。',
    card: ['通过数量', '4 / 5'],
  },
  {
    name: '图标清单',
    title: '航线图标 · 资源核查',
    owner: 'rollo',
    worker: 'pico',
    day: 3,
    request: '检查六个站点的图标包，核对每个图标的浅色与深色版本。',
    claim: '我来按清单核对图标文件名和版本。',
    result: '六组中五组齐全，极光塔缺少深色图标。清单已整理。',
    refs: ['icons.csv'],
    badge: '缺少文件',
    question: '极光塔的深色图标还未交回。',
    hint: '这里只展示文件引用，补齐原件后才能核对内容。',
    card: ['成套图标', '5 / 6'],
  },
]
export const cases = examples.map((item, index) => {
  const task = 'DEMO-00' + (index + 1)
  const event = (time, agent, status, summary, refs = []) => ({
    task,
    ts: '2025-04-0' + item.day + 'T' + time + '+08:00',
    agent,
    to: item.worker,
    kind: status === 'open' ? 'handoff' : 'work',
    status,
    title: status === 'open' ? item.title : '',
    summary,
    refs,
  })
  return [
    event('10:00:00', item.owner, 'open', item.request),
    event('10:02:15', item.worker, 'claimed', item.claim),
    event('10:18:30', item.worker, 'done', item.result, item.refs),
  ]
})
// A fourth example uses a team inbox to illustrate an address difference.
export const auditEvents = [
  ...cases.flat(),
  { ts: '2025-04-04T10:00:00Z', kind: 'handoff', task: 'DEMO-004', agent: 'rollo', to: 'studio' },
  { ts: '2025-04-04T10:06:00Z', kind: 'work', task: 'DEMO-004', agent: 'ember', status: 'done' },
]
