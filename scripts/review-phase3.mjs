import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const phase = process.argv[2] || 'after'
const dir = `test-results/phase3/${phase}`
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const errors = [], results = []
page.on('pageerror', (error) => errors.push(error.message))
const routes = ['', 'transactions', 'risk-intelligence', 'interventions', 'intervention-simulator', 'gambling', 'liquor', 'education', 'nsfas', 'sassa', 'consumer-credit', 'merchants', 'smme-credit', 'merchant-verification', 'rewards', 'communications', 'otp', 'operators', 'reports', 'audit-logs', 'integrations', 'users-roles', 'configuration', 'geographic-risk', 'beneficiary-registry', 'programmes', 'cases', 'restrictions', 'verifications', 'approvals', 'referrals'].map((path) => '/dashboard' + (path ? '/' + path : '')).concat(['/settings/account', '/settings/profile', '/settings/security', '/settings/notifications', '/settings/help'])
try {
  await page.goto('http://127.0.0.1:5173/login')
  await page.getByLabel('Email address').fill('bnombamba@icloud.com')
  await page.getByLabel('Password', { exact: true }).fill('12345678')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  const code = await page.getByText(/verification code for this browser/i).locator('strong').textContent()
  await page.getByLabel('Verification code', { exact: true }).fill(code)
  await page.getByRole('button', { name: 'Verify and sign in' }).click()
  await expect(page.locator('.sb-page-heading')).toBeVisible()
  const widths = phase === 'before' ? [1440, 390] : [1920, 1440, 1280, 1024, 768, 390, 360]
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => localStorage.setItem('lebati-dashboard-theme', value), theme)
    for (const route of routes) {
      await page.goto('http://127.0.0.1:5173' + route)
      await expect(page.locator('main')).toBeVisible()
      await expect(page.locator('main h2:visible').first()).toBeVisible()
      for (const width of widths) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        results.push({ route, theme, width, overflow })
        if (width === 1440 || width === 390) await page.screenshot({ path: `${dir}/${route.replaceAll('/', '-')}-${theme}-${width}.png` })
      }
    }
  }
  await writeFile(`${dir}/results.json`, JSON.stringify({ results, errors }, null, 2))
  console.log(JSON.stringify({ phase, routes: routes.length, checks: results.length, overflow: results.filter((item) => item.overflow > 1), errors }))
  if (phase === 'after') { expect(errors).toEqual([]); expect(results.filter((item) => item.overflow > 1)).toEqual([]) }
} finally { await browser.close() }
