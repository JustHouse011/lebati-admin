// Run against a local Vite server: node scripts/verify-frontend.mjs
// Uses only fictional browser records and the existing mock login.
import { chromium, expect } from '@playwright/test'
import { mkdir, readFile } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const origin = process.env.LEBATI_TEST_URL || 'http://127.0.0.1:5173'
await mkdir('test-results/frontend', { recursive: true })
const go = async (path) => { await page.goto(origin + path); await expect(page.locator('.sandbox-area').first()).toBeVisible() }
const snapshot = () => page.evaluate(() => JSON.parse(localStorage.getItem('lebati-sandbox-v1')))
try {
  await page.goto(origin + '/login')
  await page.getByLabel('Email address').fill('bnombamba@icloud.com')
  await page.getByLabel('Password', { exact: true }).fill('12345678')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Verify your sign-in' })).toBeVisible()
  const code = await page.getByText(/verification code for this browser/i).locator('strong').textContent()
  await page.getByLabel('Verification code', { exact: true }).fill(code)
  await page.getByRole('button', { name: 'Verify and sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Global Administrator' })).toBeVisible()
  await expect(page.locator('.sandbox-area').first()).toBeVisible()

  // Route smoke checks include all expanded feature modules.
  for (const path of ['', 'transactions', 'risk-intelligence', 'interventions', 'intervention-simulator', 'gambling', 'liquor', 'education', 'nsfas', 'sassa', 'consumer-credit', 'merchants', 'smme-credit', 'merchant-verification', 'rewards', 'communications', 'otp', 'operators', 'reports', 'audit-logs', 'integrations', 'users-roles', 'configuration']) {
    await go('/dashboard' + (path ? '/' + path : ''))
    await expect(page.locator('.sb-page-heading h2')).toBeVisible()
  }
  await go('/dashboard/transactions?institution=nsfas&category=Gambling')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export transactions', exact: true }).click()
  const exported = await download
  expect(exported.suggestedFilename()).toContain('.csv')
  const csv = await readFile(await exported.path(), 'utf8')
  expect(csv).toContain('NSFAS')
  expect(csv).not.toContain('SASSA')
  await expect(page.getByRole('combobox', { name: 'Institution', exact: true })).toHaveValue('nsfas')

  await go('/dashboard/intervention-simulator')
  await page.getByRole('button', { name: 'Initiate sandbox transaction' }).click()
  await expect(page.getByRole('button', { name: 'Send educational challenge' })).toBeVisible()
  await page.getByRole('button', { name: 'Send educational challenge' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()
  await expect(page.getByRole('timer', { name: 'Intervention time remaining' })).toContainText('remaining')
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Submit learning answer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Education completion recorded.' })).toBeVisible()
  await page.getByRole('button', { name: 'Retry eligible', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()
  let state = await snapshot()
  const intervention = state.interventions.at(-1)
  expect(intervention.status).toBe('RETRY_ELIGIBLE')
  expect(state.transactions.find((item) => item.id === intervention.transaction).status).toBe('Retry eligible')
  expect(state.messages.some((item) => item.related === intervention.id && item.purpose === 'Education completion')).toBe(true)

  // Six-input paste handling, attempt feedback, and successful isolated verification.
  await go('/dashboard/otp?tab=OTP+simulator')
  await page.getByRole('button', { name: 'Request sandbox verification' }).click()
  await page.getByLabel('Verification digit 1', { exact: true }).fill('000000')
  await page.getByRole('button', { name: 'Verify sandbox code' }).click()
  await expect(page.locator('.sb-phone [aria-live]')).toContainText('incorrect')
  await page.getByLabel('Verification digit 1', { exact: true }).evaluate((input) => {
    const clipboardData = new DataTransfer(); clipboardData.setData('text', '482153')
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  })
  await expect(page.getByLabel('Verification digit 6', { exact: true })).toHaveValue('3')
  await page.getByRole('button', { name: 'Verify sandbox code' }).click()
  await expect(page.locator('.sb-phone [aria-live]')).toContainText('Sample contact verified')

  // The existing AI opens with context; no new data is sent to its secure backend.
  await go('/dashboard')
  await page.getByRole('button', { name: 'Ask Lebati AI', exact: true }).click()
  await expect(page.getByRole('dialog', { name: /Lebati AI/ })).toBeVisible()
  await page.getByRole('button', { name: 'Close Lebati AI', exact: true }).click()

  await go('/dashboard/merchants')
  await page.getByRole('button', { name: 'Register merchant', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Business name').fill('Sandbox test retailer')
  for (let step = 0; step < 4; step++) await dialog.getByRole('button', { name: 'Continue', exact: true }).click()
  await dialog.getByRole('button', { name: 'Request sandbox verification' }).click()
  await dialog.getByLabel('Verification digit 1', { exact: true }).fill('482153')
  await dialog.getByRole('button', { name: 'Verify sandbox code' }).click()
  await expect(dialog.getByText('Sample contact verification completed.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Continue', exact: true }).click()
  await dialog.getByRole('button', { name: 'Continue', exact: true }).click()
  await dialog.getByRole('button', { name: 'Submit sample registration' }).click()
  await expect(dialog).not.toBeVisible()
  state = await snapshot()
  const merchant = state.merchants.find((item) => item.name === 'Sandbox test retailer')
  expect(merchant.status).toBe('Verification pending')
  await go('/dashboard/merchant-verification')
  await page.getByRole('button', { name: 'Sandbox test retailer', exact: true }).click()
  for (const checkbox of await dialog.getByRole('checkbox').all()) await checkbox.check()
  await dialog.getByLabel('Verification decision').selectOption('Verified')
  await dialog.getByLabel('Decision note').fill('Sample evidence reviewed in browser test')
  await dialog.getByRole('button', { name: 'Confirm sample verification' }).click()
  await expect(dialog.getByText('Verified', { exact: true }).first()).toBeVisible()
  state = await snapshot()
  expect(state.merchants.find((item) => item.id === merchant.id).status).toBe('Verified')
  expect(state.audit.some((item) => item.resource === merchant.id)).toBe(true)
  await dialog.getByRole('button', { name: 'Close details', exact: true }).click()
  await page.reload()
  expect((await snapshot()).merchants.some((item) => item.id === merchant.id)).toBe(true)

  // Active groups can collapse and both themes retain responsive page bounds.
  await go('/dashboard')
  const group = page.getByRole('button', { name: 'Platform overview', exact: true })
  await group.click()
  await expect(group).toHaveAttribute('aria-expanded', 'false')
  await group.click()
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  await page.getByRole('button', { name: 'Expand sidebar' }).click()
  for (const theme of ['light', 'dark']) {
    const toggle = page.getByRole('button', { name: 'Switch to ' + theme + ' mode' })
    if (await toggle.count()) await toggle.click()
    for (const [width, height] of [[1440,1000], [834,1112], [390,844]]) {
      await page.setViewportSize({ width, height })
      await page.screenshot({ path: `test-results/frontend/overview-${theme}-${width}.png`, fullPage: true })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      await go('/dashboard/merchants')
      await page.getByRole('button', { name: 'Sandbox test retailer', exact: true }).click()
      await expect(dialog).toBeVisible()
      await dialog.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)))
      const bounds = await dialog.boundingBox()
      expect(bounds.x).toBeGreaterThanOrEqual(0)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1)
      await page.screenshot({ path: `test-results/frontend/merchant-${theme}-${width}.png` })
      await dialog.getByRole('button', { name: 'Close details', exact: true }).click()
      await go('/dashboard')
    }
  }
  expect(errors).toEqual([])
  console.log('PASS: 23 routes; shared intervention; OTP; merchant registration/verification; persistence; CSV; navigation; light/dark at desktop/tablet/mobile. No browser exceptions.')
} finally { await browser.close() }
