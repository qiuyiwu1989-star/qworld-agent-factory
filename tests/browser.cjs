const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  path = require('path'),
  fs = require('fs')
const dir = path.resolve('dist')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--enable-unsafe-swiftshader', ...(process.env.FLAT ? ['--disable-webgl'] : [])],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
    const errors = []
    p.on('pageerror', (e) => {
      console.error(e)
      errors.push(e)
    })
    p.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push(r.url())
    })
    p.setDefaultTimeout(6000)
    const snap = (n) =>
      process.env.PREVIEW && !process.env.FLAT
        ? p.screenshot({ path: 'docs/' + n + '.png', fullPage: true })
        : null
    const hit = (v) =>
      p
        .locator('[data-do="' + v + '"]:visible')
        .first()
        .click()
    const chk = async () => assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
    await p.goto(require('url').pathToFileURL(dir + '/index.html').href)
    await p.waitForSelector('#details h2')
    await p.waitForTimeout(300)
    await snap('workshop')
    if (!process.env.FLAT) {
      assert(await p.isVisible('canvas'))
      await hit('step-0')
      await p.waitForTimeout(180)
      await snap('handoff')
      await hit('play')
      await p.waitForTimeout(400)
      await hit('play')
      assert((await p.innerText('#signal')).includes('暂停'))
    }
    await hit('step-2')
    await hit('piece')
    await p.waitForSelector('iframe')
    await p.frameLocator('iframe').locator('body').waitFor()
    assert((await p.frameLocator('iframe').locator('body').innerText()).length > 25)
    await p.frameLocator('iframe').locator('#long').click()
    assert.equal(await p.frameLocator('iframe').locator('#time').textContent(), '32 分钟')
    await p.click('#close')
    await hit('spec')
    await p.click('#close')
    for (const j of [1, 2, 0]) {
      await hit('case-' + j)
      await hit('evidence')
      assert.equal(await p.locator('.event').count(), 3)
      await p.click('#close')
      await hit('step-1')
      await hit('step-2')
    }
    await hit('opinion')
    await p.fill('textarea', '建议保留变化')
    let dl = p.waitForEvent('download')
    await hit('save')
    assert(fs.readFileSync(await (await dl).path(), 'utf8').includes('DEMO-001'))
    await p.click('#close')
    await p.click('#local')
    await hit('audit')
    await chk()
    await hit('recent')
    assert((await p.innerText('pre')).includes('1 张'))
    await p.click('#close')
    await p.setInputFiles('#pick', {
      name: '安全测试.md',
      mimeType: 'text/plain',
      buffer: Buffer.from('<b>test</b>'),
    })
    await hit('recent')
    await p.locator('#preview').getByText('<b>test</b>').waitFor()
    await p.click('#close')
    await p.evaluate(() => {
      window.files = [new File(['A'], 'test.md', { lastModified: 1 })]
      window.showDirectoryPicker = async () => ({
        name: '测试',
        async *values() {
          for (const f of window.files) yield { name: f.name, kind: 'file', getFile: async () => f }
        },
      })
    })
    await hit('watch')
    await p.getByText('已有 1 个文件', { exact: false }).waitFor()
    await p.evaluate(() => {
      window.files = [
        new File(['BB'], 'test.md', { lastModified: 2 }),
        new File(['xyz'], 'added.txt'),
      ]
    })
    await p.getByText(/·　新增/).waitFor()
    await p.getByText(/·　更新/).waitFor()
    await p.evaluate(() => (window.files = []))
    await p
      .getByText(/·　移出/)
      .first()
      .waitFor()
    await hit('stop')
    await p.click('#history')
    for (const width of [980, 390, 355]) {
      await p.setViewportSize({ width, height: 844 })
      await chk()
    }
    assert.equal(errors.length, 0)
    console.log(
      '3D / offline, modal, event steps, prototype, note export, audit, file read, mocked directory updates, mobile OK',
    )
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
