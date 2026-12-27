import { buildScene } from './scene.js'
import { roster, cases, examples, auditEvents } from '../examples/team.js'
import { audit, differences } from './check.js'
const faces = __FACES__,
  $ = (s) => document.querySelector(s),
  set = (s, t) => ($(s).textContent = t),
  html = (s, t) => ($(s).innerHTML = t)
const x = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const btn = (code, s, cl = '') =>
  '<button data-do="' + code + '" class="' + cl + '">' + s + '</button>'
const clock = (t) => new Date(new Date(t).getTime() + 28800000).toISOString().slice(11, 19)
const num = (id) => roster.findIndex((r) => r[0] === id),
  label = (id) => roster[num(id)][1]
const dl = (name, data) => {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
const chooser = examples.map((e) => e.name)
const decks = examples.map((e) => [
  e.title,
  e.badge,
  e.question,
  e.request,
  e.claim,
  e.result,
  ...e.card,
])
const actions = ['发出委托', '认领工单', '交回结果']
let id = 0,
  k = 2,
  playing = false,
  paused = false,
  local = false,
  scene = null
const notes = {}
const modal = (title, body, wide = false) => {
  const d = $('dialog')
  d.classList.toggle('wide', wide)
  set('#modalTitle', title)
  html('#inside', body)
  $('#inside').scrollTop = 0
  if (!d.open) d.showModal()
}
$('#close').onclick = () => $('dialog').close()
$('dialog').onclose = () => html('#inside', '')
function inspect() {
  if (playing && !paused) play()
  if (local) {
    if (latest) readRecord(latest)
    return
  }
  if (k !== 2) return
  if (id) {
    evidence()
    return
  }
  modal(
    '星港导览　/　交付样稿 · 合成数据',
    '<iframe title="星港导览交互原型" sandbox="allow-scripts"></iframe>',
    true,
  )
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'"
  $('iframe').srcdoc = __PAPER__.replace(
    '<head>',
    '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">',
  )
}
try {
  scene = buildScene($('canvas'), inspect)
} catch {
  $('canvas').hidden = true
  $('#fallback').hidden = false
  $('#reset').hidden = true
}
$('#reset').onclick = () => scene?.reset()
function history() {
  const c = cases[id],
    d = decks[id],
    ids = [num(c[0].agent), num(c[0].to)]
  set('#tag', 'QWORLD　/　AGENT BUS　·　示例工单')
  set('h1', d[0])
  html('#switch', chooser.map((v, i) => btn('case-' + i, v, i === id ? 'on' : '')).join(''))
  html(
    '#names',
    '<span>' +
      label(c[0].agent) +
      '</span>' +
      btn('piece', id ? '核对回报 ↗' : '打开样稿 ↗', 'piece') +
      '<span>' +
      label(c[0].to) +
      '</span>',
  )
  if (!scene) html('#fallback', ids.map((i) => '<img alt="" src="' + faces[i] + '">').join(''))
  scene?.select(ids, d[6], d[7], k)
  set('#note', '北京时间　·　动作按记录编排，省略实际等待时间。认领不代表在线，交回不代表验收。')
  set('#extra', '核对三条原始摘要 ↗')
  showStep()
}
function showStep() {
  const c = cases[id],
    d = decks[id],
    a = c[k]
  const title = label(a.agent),
    when = clock(a.ts)
  set(
    '#signal',
    scene
      ? (playing ? (paused ? '回放暂停' : '示例回放中') : '示例工单') + '　/　3D 动作示意'
      : '示例工单　/　静态角色',
  )
  html(
    '#bubble',
    '<button data-do="evidence"><small>' +
      title +
      '　·　' +
      actions[k] +
      '摘要　↗</small><b>' +
      d[3 + k] +
      '</b></button>',
  )
  $('#bubble').className = k ? 'right' : 'left'
  $('.piece').style.visibility = k === 2 ? 'visible' : 'hidden'
  html(
    '#controls',
    '<div class="bar">' +
      (scene
        ? btn('play', playing ? (paused ? '▶　继续' : 'Ⅱ　暂停') : '▶　回放交接', 'play')
        : '') +
      '<small>' +
      c[0].ts.slice(0, 10) +
      '　/　' +
      c[0].task +
      '</small></div><div class="steps">' +
      c
        .map((o, i) =>
          btn(
            'step-' + i,
            '<small>0' + (i + 1) + '　' + clock(o.ts) + '</small><b>' + actions[i] + '</b>',
            i === k ? 'active' : '',
          ),
        )
        .join('') +
      '</div>',
  )
  html(
    '#details',
    '<div class="cap"><small>交接记录　/　0' +
      (k + 1) +
      '</small><span class="badge">' +
      (k === 2 ? d[1] : k ? '已认领' : '等待认领') +
      '</span></div><h2>' +
      actions[k] +
      '</h2><div class="sender"><img src="' +
      faces[num(a.agent)] +
      '" alt=""><div><b>' +
      title +
      (k === 0 ? ' → ' + label(c[0].to) : '') +
      '</b><small>' +
      when +
      '　·　工单摘要</small></div></div><p class="excerpt">' +
      x(a.summary || '签收时没有附带说明。') +
      '</p>' +
      (a.refs.length
        ? '<div class="files">' +
          a.refs
            .map((f, i) =>
              !id && k === 2
                ? btn(
                    i ? 'spec' : 'piece',
                    '<span>' + x(f) + '</span><b>' + (i ? '阅读说明' : '试用样稿') + ' ↗</b>',
                    'file',
                  )
                : '<div class="file"><span>' + x(f) + '</span><small>仅文件引用</small></div>',
            )
            .join('') +
          '</div>'
        : '') +
      '<div class="space"></div>' +
      (k === 2
        ? '<div class="verdict"><small>' +
          (id ? '复核提示' : '待你判断') +
          '</small><h3>' +
          d[2] +
          '</h3><p>' +
          examples[id].hint +
          '</p></div>' +
          btn('opinion', notes[id] ? '查看本地意见 →' : '写一条本地意见 →', 'go')
        : btn('step-' + (k + 1), '查看下一条记录 →', 'go')) +
      '<small class="fine">示例回放。意见可下载，不会回传或派单。</small>',
  )
}
function seek(i) {
  playing = false
  paused = false
  k = i
  scene?.seek(k)
  showStep()
}
function play() {
  if (!scene) return
  if (playing) {
    paused = !paused
    scene.pause()
    showStep()
    return
  }
  playing = true
  paused = false
  scene.play((i) => {
    if (i === 3) {
      playing = false
      k = 2
    } else k = i
    showStep()
  })
}
function evidence() {
  if (playing && !paused) play()
  modal(
    '工单核对　/　' + cases[id][0].task,
    cases[id]
      .map(
        (e, i) =>
          '<div class="event"><small>' +
          clock(e.ts) +
          '　·　' +
          actions[i] +
          '　/　' +
          x(e.agent) +
          (i === 0 ? ' → ' + x(e.to) : '') +
          '</small><h3>' +
          x(e.title || label(e.agent)) +
          '</h3><p>' +
          x(e.summary || '仅认领，未附说明。') +
          '</p>' +
          (e.refs.length ? '<small>引用　' + e.refs.map(x).join('　·　') + '</small>' : '') +
          '</div>',
      )
      .join('') + '<p>本页全部工单均为虚构示例。</p>',
  )
}
function opinion() {
  const ref = cases[id][2]
  modal(
    '本地意见　/　' + decks[id][0],
    '<p>' +
      ref.task +
      '　·　' +
      ref.ts.slice(0, 10) +
      ' ' +
      clock(ref.ts) +
      '</p><p>' +
      x(ref.refs.join('　·　')) +
      '</p><textarea id="op" maxlength="2400" placeholder="希望保留或修改哪一处？"></textarea>' +
      btn('save', '下载意见草稿 ↓', 'go') +
      '<small>只针对这次交回。刷新页面会清空未下载的内容。</small>',
  )
  $('#op').value = notes[id] || ''
  $('#op').oninput = (e) => {
    notes[id] = e.target.value
    $('#inside .go').disabled = !notes[id].trim()
  }
  $('#inside .go').disabled = !$('#op').value.trim()
}
function save() {
  const r = cases[id][2]
  if (!notes[id]?.trim()) return
  dl(
    '意见草稿-' + r.task + '.txt',
    [
      'QWorld · 本人意见草稿（未发送、未验收）',
      decks[id][0],
      r.task,
      r.ts,
      r.agent,
      ...r.refs,
      '',
      notes[id],
    ].join('\n'),
  )
}
function nav() {
  stopWatch()
  local = location.hash === '#files'
  playing = paused = false
  scene?.stop()
  $('#history').className = local ? '' : 'on'
  $('#local').className = local ? 'on' : ''
  $('.room').classList.toggle('local', local)
  if (local) {
    initFiles()
  } else {
    history()
  }
}
window.addEventListener('hashchange', () => {
  if ($('dialog').open) $('dialog').close()
  nav()
})
$('#extra').onclick = () => (local ? about() : evidence())
$('#about').onclick = () => about()
function about() {
  if (playing && !paused) play()
  modal(
    '数据和动作从哪里来',
    '<h3>交接现场</h3><p>三个场景均使用虚构示例。播放把委托、认领、交回压缩为约 10 秒。机器人行走和递交是示意。认领后没有记录到具体工作过程，不能据此判断在线。</p><h3>成果</h3><p>星港导览的交互样稿与设计说明为本项目内置示例。其他文件只显示引用。意见下载到本地，不是正式审批。</p><h3>本机成果盘</h3><p>本机核对程序可重新计算 11 条示例记录，独立生成一份报告。也可选择文件，或用支持目录权限的浏览器只读跟看一个文件夹。只比较顶层文件名、大小和最后修改时间，无法判断作者、内容差异或具体工具。仅打开预览时读取选定文本的前 64 KB，HTML 作为纯文本展示。</p><p>不调用外部服务。切换视图或关闭页面停止跟看，刷新即清空记录。跟看间隔约 3 秒，后台标签页可能延迟。</p>',
  )
}
let watch = null,
  token = 0,
  timer,
  previous = null,
  log = [],
  latest = null,
  report = '',
  readout = '尚未选择目录',
  timeSeen = ''
const supported = (n) => /\.(md|txt|html|pdf|csv|json)$/i.test(n) && !n.startsWith('.')
function stopWatch() {
  token++
  clearTimeout(timer)
  if (watch) readout = '跟看已停止'
  watch = null
  previous = null
}
function record(type, name, file, detail = '') {
  const stamp = clock(Date.now())
  const r = { type, name, file, detail, stamp }
  log.unshift(r)
  if (log.length > 60) log.length = 60
  latest = r
}
function initFiles() {
  set('#tag', 'QWORLD　/　LOCAL　·　只读')
  set('h1', '本机成果盘')
  html(
    '#switch',
    btn('audit', '重新核对工单', 'on') +
      btn('pick', '选择文件') +
      btn(watch ? 'stop' : 'watch', watch ? '停止跟看' : '跟看目录'),
  )
  set('#note', '递交动作表示发现文件变化，无法确定作者。仅手动预览时读取文本，刷新后清空。')
  set('#extra', '跟看范围与限制 ↗')
  if (!scene) html('#fallback', '<img src="' + faces[1] + '" alt="">')
  paintFiles()
}
function paintFiles() {
  const ready = !!(latest?.file || latest?.report),
    r = latest
  set('#signal', watch ? '已连接本机目录　/　只读' : '本机工具　/　未连接 Agent')
  $('#bubble').className = 'right'
  html(
    '#bubble',
    '<div><small>' +
      (r ? x(r.type) + '　/　' + r.stamp : '本机观察器　/　操作提示') +
      '</small><b>' +
      x(r ? r.name : '选择成果目录，或直接运行一次工单核对。') +
      '</b></div>',
  )
  html(
    '#names',
    '<span></span>' +
      (ready ? btn('recent', '查看最新结果 ↗', 'piece') : '<span></span>') +
      '<span>本机观察器</span>',
  )
  scene?.select(
    [0, 1],
    '本机成果',
    ready ? (r.file ? '文件' : '核对报告') : '',
    ready ? 2 : 1,
    true,
  )
  html(
    '#controls',
    '<div class="bar"><b>' +
      x(readout) +
      '</b><small id="fresh">' +
      x(timeSeen) +
      '</small></div><p>可把成果文件夹拖进这里。只跟看第一层的 MD、TXT、HTML、PDF、CSV 和 JSON。按文件名、大小和修改时间发现变化，每 3 秒检查一次。作者未知。</p>',
  )
  html(
    '#details',
    '<div class="cap"><small>本次打开期间　/　最近 60 条</small>' +
      btn('clear', '清空记录') +
      '</div><h2>发生了什么</h2><div class="stream">' +
      (log.length
        ? log
            .map((a, i) =>
              btn(
                'log-' + i,
                '<small>' +
                  a.stamp +
                  '　·　' +
                  x(a.type) +
                  '</small><b>' +
                  x(a.name) +
                  '</b><small>' +
                  x(a.detail) +
                  '</small>',
                'logrow',
              ),
            )
            .join('')
        : '<div class="empty"><h3>先用现成的工单试一次</h3><p>程序会在浏览器内核对 11 条示例事件，生成一份可下载的报告。也可以只读跟看自己的成果文件夹。</p>' +
          btn('audit', '运行本机核对 →', 'go') +
          '</div>') +
      '</div><div class="space"></div><small class="fine">这是一只工具角色，不能据此推断其他 Agent 在线。文件仅供查看，不会修改原件。</small>',
  )
}
function runAudit() {
  try {
    const meta = auditEvents
    const { counts, report: result } = audit(meta)
    report = result
    record(
      '读取完成',
      '读取 ' + meta.length + ' 条示例事件',
      null,
      '输入来自演示工单与一个共享收件箱示例。',
    )
    record(
      '比对完成',
      counts[0] + ' 张工单，' + counts[1] + ' 张有后续记录',
      null,
      '比对原收件地址和最后回报地址。',
    )
    record(
      '生成报告',
      '工单地址复核.md',
      null,
      counts[2] + ' 张地址不同，其中 ' + counts[3] + ' 张也与原发件地址不同。',
    )
    latest.report = result
  } catch {
    record('失败', '示例记录无法归并', null, '未生成报告。')
  }
  paintFiles()
  if (latest?.report) scene?.deposit()
}
function fileInfo(file) {
  return (
    file.size.toLocaleString('zh-CN') +
    ' 字节　·　修改于 ' +
    new Date(file.lastModified).toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour12: false,
    })
  )
}
async function monitor(dropped) {
  if (!dropped && !window.showDirectoryPicker) {
    readout = '此浏览器不支持持续跟看，可用「选择文件」'
    paintFiles()
    return
  }
  stopWatch()
  const seq = ++token
  let dir
  try {
    dir = dropped || (await window.showDirectoryPicker({ mode: 'read' }))
  } catch (e) {
    if (seq === token && e.name !== 'AbortError') {
      readout = '无法读取目录，可用「选择文件」'
      paintFiles()
    }
    return
  }
  if (seq !== token || !local) return
  watch = dir
  previous = null
  timeSeen = ''
  readout = '建立目录基线…'
  initFiles()
  async function scan() {
    if (seq !== token) return
    try {
      const now = new Map()
      for await (const item of dir.values()) {
        if (seq !== token) return
        if (item.kind !== 'file' || !supported(item.name)) continue
        if (now.size >= 500) throw Error('limit')
        const file = await item.getFile()
        now.set(file.name, file)
      }
      if (seq !== token) return
      const changes = previous ? differences(previous, now) : []
      timeSeen = '最后读取 ' + clock(Date.now())
      readout = '跟看 ' + dir.name + ' · ' + now.size + ' 个文件'
      if (!previous)
        record('开始跟看', dir.name, null, '已有 ' + now.size + ' 个文件作为基线，不计为新交付。')
      for (const [name, type, file] of changes)
        record(type, name, type === '移出' ? null : file, fileInfo(file))
      const redraw = !previous || changes.length
      previous = now
      if (redraw) {
        paintFiles()
        if (changes.length && latest.file) scene?.deposit()
      } else set('#fresh', timeSeen)
      timer = setTimeout(scan, 3000)
    } catch (e) {
      if (seq !== token) return
      stopWatch()
      readout =
        e.message === 'limit' ? '请选不超过 500 个目标文件的目录' : '读取中断 · 保留最后记录'
      initFiles()
    }
  }
  scan()
}
let previewToken = 0
async function readRecord(r) {
  if (!r) return
  const key = ++previewToken
  const info = '<small>' + x(r.type) + '　/　' + r.stamp + '</small><p>' + x(r.detail) + '</p>'
  if (r.report) {
    modal(
      '工单地址复核',
      info + btn('download', '下载报告 ↓', 'go') + '<pre>' + x(r.report) + '</pre>',
    )
    return
  }
  if (!r.file || /\.pdf$/i.test(r.name)) {
    modal(r.name, info + (r.file ? '<p>PDF 仅列出文件信息，请在原目录查看。</p>' : ''))
    return
  }
  modal(r.name, info + '<pre id="preview">读取本地文本…</pre>')
  try {
    const body = await r.file.slice(0, 65536).text()
    if ($('#preview') && key === previewToken)
      set('#preview', body + (r.file.size > 65536 ? '\n…只展示前 64 KB。' : ''))
  } catch {
    if ($('#preview') && key === previewToken)
      set('#preview', '这份文件已改变或无法读取，请选择最新版本。')
  }
}
document.addEventListener('dragover', (e) => {
  if (local) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }
})
document.addEventListener('drop', async (e) => {
  if (!local) return
  e.preventDefault()
  const entries = e.dataTransfer.items,
    files = [...e.dataTransfer.files],
    first = entries?.[0],
    seq = token
  if (entries.length === 1 && first?.getAsFileSystemHandle) {
    try {
      const h = await first.getAsFileSystemHandle()
      if (!local || seq !== token) return
      if (h?.kind === 'directory') {
        await monitor(h)
        return
      }
    } catch {}
  }
  if (!local || seq !== token) return
  if (!files.some((f) => supported(f.name))) {
    readout = '请用「跟看目录」或选取支持的文本文件'
    paintFiles()
    return
  }
  addFiles(files)
})
function addFiles(files) {
  let n = 0
  for (const f of files)
    if (supported(f.name)) {
      record('手动选择', f.name, f, fileInfo(f))
      n++
    }
  if (!n) record('不支持', '请选择支持的文件格式', null)
  paintFiles()
  if (n) scene?.deposit()
}
$('#pick').onchange = (e) => {
  addFiles(e.target.files)
  e.target.value = ''
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (!b) return
  const [op, i] = b.dataset.do.split('-')
  if (playing && !paused && !['play', 'step', 'case'].includes(op)) play()
  switch (op) {
    case 'case':
      id = +i
      k = 2
      playing = paused = false
      history()
      break
    case 'step':
      seek(+i)
      break
    case 'play':
      play()
      break
    case 'piece':
      inspect()
      break
    case 'spec':
      modal('设计说明　/　SPEC.md', '<pre>' + x(__SPEC__) + '</pre>')
      break
    case 'opinion':
      opinion()
      break
    case 'save':
      save()
      break
    case 'evidence':
      evidence()
      break
    case 'pick':
      $('#pick').click()
      break
    case 'audit':
      runAudit()
      break
    case 'watch':
      monitor()
      break
    case 'stop':
      stopWatch()
      initFiles()
      break
    case 'clear':
      stopWatch()
      latest = null
      log = []
      report = ''
      timeSeen = ''
      readout = '未跟看'
      initFiles()
      break
    case 'recent':
      readRecord(latest)
      break
    case 'log':
      readRecord(log[+i])
      break
    case 'download':
      dl('工单地址复核.md', report)
      break
  }
})
nav()
