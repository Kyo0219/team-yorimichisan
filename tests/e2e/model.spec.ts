import { test, expect } from '@playwright/test'
import { routeStations, sample, yamanote } from '../../src/lib/route'
import { alongRoute, candidates } from '../../src/lib/roulette'
import { spots } from '../../src/data'

// 通常テストや npx playwright test では重みを取得しない。
test.skip(process.env.npm_lifecycle_event !== 'test:ai', 'npm run test:ai の明示実行時のみ（約360 MB）')
test('Qwen3 の実推論で気分・同行者を判定し、検証した予算と時間で絞り込む', async ({ page, context, baseURL }) => {
  test.setTimeout(360_000)
  const outside: string[] = []
  context.on('requestfailed', r => console.warn('取得失敗', new URL(r.url()).hostname, r.failure()?.errorText))
  context.on('response', r => {
    if (r.status() >= 400) console.warn('HTTP', r.status(), new URL(r.url()).hostname)
  })
  context.on('request', request => {
    if (!request.url().startsWith(baseURL!)) outside.push(request.method() + ' ' + new URL(request.url()).hostname)
  })
  await page.clock.setFixedTime(new Date('2027-01-16T11:00:00+09:00'))
  await page.goto('./')
  await page.getByText('サンプルで試す').click()
  for (const route of [sample, yamanote]) {
    if (route === yamanote) {
      // 同じブラウザで路線を変更。2回目はテスト用サーバー以外の通信を遮断する。
      await page.locator('.route-button').click()
      await page.getByRole('button', { name: '路線から選ぶ', exact: true }).click()
      await page.locator('dialog #line').selectOption(route.lineId)
      await page.getByRole('button', { name: 'この区間で探す' }).click()
      await expect(page.locator('.route-button')).toContainText('外回り')
      outside.length = 0
      await context.route('**/*', r => r.request().url().startsWith(baseURL!) ? r.continue() : r.abort())
    }
    await page.getByRole('button', { name: /言葉で相談/ }).click()
    await page.getByText('例文を入れる').click()
    const input = await page.getByRole('textbox').inputValue()
    const start = page.getByText('モデルを取得して探す')
    await expect(start, 'WebGPU と shader-f16 が必要です').toBeEnabled()
    expect(outside).toEqual([])
    const started = Date.now()
    await start.click()
    await page.getByText(/読み取った条件|AIで読み取れません/).first().waitFor({ timeout: 300_000 })
    if (await page.getByRole('alert').isVisible()) console.log('取得先', outside)
    await expect(page.getByRole('heading', { name: '条件に合う場所' })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByText(/この条件で回す|もう一度回す/)).toHaveCount(0)
    const conditions = await page.locator('.result-criteria').innerText()
    for (const name of ['500円', '40分以内', '静か', 'ひとり']) expect(conditions).toContain(name)
    expect(outside.every(s => s.startsWith('GET ') || s.startsWith('HEAD '))).toBeTruthy()
    const result = await page.locator('.suggestion h2').innerText()
    const pool = alongRoute(spots, routeStations(route), '2027-01-16')
    const allowed = candidates(pool, { tags: ['ひとり', '静か'], minutes: 40, budget: 500 }, '2027-01-16')
    const match = allowed.find(s => s.name === result)
    expect(match).toBeDefined()
    const station = routeStations(route).find(s => s.id === match?.stationId)!
    await expect(page.locator('.suggestion-head p')).toContainText(station.name + '駅')
    console.log({
      line: route.lineId, input, conditions, station: station.name, result,
      elapsedMs: Date.now() - started, downloads: [...new Set(outside)],
    })
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(input)
    if (route === yamanote) expect(outside).toEqual([])
  }
})
