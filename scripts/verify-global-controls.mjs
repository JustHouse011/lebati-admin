// Local-only visual contract and interaction checks; never calls payment/message providers.
import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const origin = process.env.LEBATI_TEST_URL || 'http://127.0.0.1:5173'
const dir = process.env.LEBATI_TEST_URL ? 'test-results/production-controls' : 'test-results/global-controls'
await mkdir(dir, { recursive: true })
const errors = [], results = []
page.on('pageerror', (error) => errors.push(error.message))
const routes = ['', 'transactions', 'risk-intelligence', 'interventions', 'intervention-simulator', 'gambling', 'liquor', 'education', 'nsfas', 'sassa', 'consumer-credit', 'merchants', 'smme-credit', 'merchant-verification', 'rewards', 'communications', 'otp', 'operators', 'reports', 'audit-logs', 'integrations', 'users-roles', 'configuration', 'geographic-risk', 'beneficiary-registry', 'programmes', 'cases', 'restrictions', 'verifications', 'approvals', 'referrals'].map((path) => '/dashboard' + (path ? '/' + path : '')).concat(['/settings/account', '/settings/profile', '/settings/security', '/settings/notifications', '/settings/help'])
async function check(route, theme, width) {
  await page.setViewportSize({ width, height: 1000 })
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const violations = await page.evaluate(() => {
    const visible = (el) => el.getClientRects().length > 0
    const fields = [...document.querySelectorAll('input:not([type=checkbox],[type=radio],[type=file],[type=range],[type=hidden],[type=button],[type=submit],[type=reset],[type=color]),select,textarea')].filter(visible)
    const issues = []
    for (const el of fields) {
      const css = getComputedStyle(el)
      if (css.backgroundColor !== 'rgba(0, 0, 0, 0)' || css.borderTopWidth !== '0px' || css.borderLeftWidth !== '0px' || css.borderRightWidth !== '0px' || css.borderBottomWidth !== '2px' || css.borderRadius !== '0px' || css.boxShadow !== 'none') issues.push({ field: el.getAttribute('aria-label') || el.name || el.id || el.tagName, background: css.backgroundColor, border: [css.borderTopWidth, css.borderRightWidth, css.borderBottomWidth, css.borderLeftWidth], radius: css.borderRadius, shadow: css.boxShadow })
      const wrapper = el.parentElement
      if (wrapper?.querySelector(':scope > svg')) {
        const shell = getComputedStyle(wrapper)
        if (shell.borderTopWidth !== '0px' || shell.borderLeftWidth !== '0px' || shell.borderRightWidth !== '0px') issues.push({ boxedIconWrapper: el.name || el.placeholder || el.tagName })
      }
    }
    for (const el of [...document.querySelectorAll('button')].filter(visible)) if (getComputedStyle(el).borderRadius !== '32px') issues.push({ button: el.textContent.trim().slice(0,50), radius: getComputedStyle(el).borderRadius })
    for (const el of [...document.querySelectorAll('.settings-button:not(.secondary):not(.danger):not(.destructive), .sb-tabs button[aria-current=page], .settings-area nav a[aria-current=page]')].filter(visible)) {
      const css = getComputedStyle(el)
      if (css.backgroundColor !== 'rgb(231, 195, 117)' || css.color !== 'rgb(19, 34, 53)') issues.push({ primary: el.textContent.trim(), background: css.backgroundColor, text: css.color })
    }
    const active = document.querySelector('#workspace-navigation a[aria-current=page]')
    if (active) {
      const css = getComputedStyle(active)
      const icon = active.querySelector('svg')
      if (css.backgroundColor !== 'rgb(231, 195, 117)' || css.color !== 'rgb(19, 34, 53)' || css.backgroundImage !== 'none' || css.boxShadow !== 'none' || (icon && getComputedStyle(icon).color !== 'rgb(19, 34, 53)')) issues.push({ sidebar: 'Active navigation must be solid gold with navy text/icon and no shadow/gradient' })
    }
    const featured = document.querySelector('.sb-primary-metrics .sb-metric:first-child')
    if (featured) {
      const css = getComputedStyle(featured)
      if (css.backgroundColor !== 'rgb(19, 34, 53)' || css.backgroundImage !== 'none' || getComputedStyle(featured.querySelector('dd')).color !== 'rgb(255, 255, 255)' || getComputedStyle(featured.querySelector('dt')).color !== 'rgb(231, 195, 117)') issues.push({ featured: 'Featured KPI must be solid navy with white value and gold label' })
    }
    // Audit the known retired brand hues; semantic red/amber/green and neutral navy remain valid.
    const retired = new Set(['rgb(36, 74, 202)', 'rgb(52, 94, 227)', 'rgb(49, 86, 209)', 'rgb(24, 59, 154)', 'rgb(113, 148, 245)', 'rgb(76, 116, 209)', 'rgb(36, 71, 142)'])
    for (const el of [...document.querySelectorAll('body *')].filter(visible)) {
      const css = getComputedStyle(el)
      if ([css.color, css.backgroundColor, css.fill, css.stroke].some((colour) => retired.has(colour))) issues.push({ retiredBrandColour: el.tagName, className: String(el.className).slice(0,70) })
    }
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push({ overflow: document.documentElement.scrollWidth - innerWidth })
    return issues
  })
  results.push({ route, theme, width, violations })
  if ((width === 1440 && ['', '/dashboard', '/dashboard/otp', '/settings/account'].includes(route)) || (width === 390 && ['/login', '/dashboard/otp'].includes(route))) await page.screenshot({ path: `${dir}/${route.replaceAll('/','-')}-${theme}-${width}.png` })
}
async function focusContract(field) {
  const height = (await field.boundingBox()).height
  await field.focus()
  await expect(field).toHaveCSS('border-bottom-color', 'rgb(231, 195, 117)')
  expect((await field.boundingBox()).height).toBe(height)
  await expect(field).toHaveCSS('outline-style', 'solid')
}
try {
  for (const theme of ['light', 'dark']) {
    await page.goto(origin + '/login')
    await page.evaluate((value) => localStorage.setItem('lebati-dashboard-theme', value), theme)
    await page.reload()
    await expect(page.getByLabel('Email address')).toBeVisible()
    expect(await page.getByLabel('Email address').evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft))).toBeGreaterThanOrEqual(40)
    await check('/login', theme, 1440)
    await check('/login', theme, 390)
    await focusContract(page.getByLabel('Email address'))
    await page.getByLabel('Email address').fill('invalid-email')
    await page.getByLabel('Password', { exact: true }).fill('short')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.getByText('Enter a valid business email address.')).toBeVisible()
    await expect(page.getByLabel('Email address')).toHaveCSS('border-bottom-color', theme === 'dark' ? 'rgb(255, 158, 171)' : 'rgb(180, 56, 72)')
    await page.getByLabel('Email address').fill('bnombamba@icloud.com')
    await page.getByLabel('Password', { exact: true }).fill('12345678')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    const code = await page.getByText(/verification code for this browser/i).locator('strong').textContent()
    await check('/login-otp', theme, 390)
    await page.getByLabel('Verification code', { exact: true }).fill(code)
    await page.getByRole('button', { name: 'Verify and sign in' }).click()
    await expect(page.locator('.sb-page-heading')).toBeVisible()
    for (const route of routes) {
      await page.goto(origin + route)
      await expect(page.locator('main h2:visible').first()).toBeVisible()
      for (const width of [1440, 768, 390]) await check(route, theme, width)
    }
    await page.goto(origin + '/dashboard/otp')
    await page.getByRole('button', { name: 'Request sandbox verification' }).click()
    await focusContract(page.getByLabel('Verification digit 1', { exact: true }))
    await check('/otp-inputs', theme, 390)
    await page.getByLabel('Verification digit 1', { exact: true }).fill('482153')
    await page.getByRole('button', { name: 'Verify sandbox code' }).click()
    await expect(page.locator('.sb-phone [aria-live]')).toContainText('Sample contact verified')
    await page.goto(origin + '/dashboard/transactions')
    await expect(page.getByLabel('From')).toBeVisible()
    await page.getByLabel('From').fill('2026-08-01')
    await focusContract(page.getByLabel('From'))
    await page.getByLabel('Province', { exact: true }).selectOption('Gauteng')
    await expect(page.getByLabel('Province', { exact: true })).toHaveValue('Gauteng')
    expect(await page.getByLabel('Province', { exact: true }).locator('option').first().evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
    await page.goto(origin + '/onboarding/invitation')
    await expect(page.getByRole('heading', { name: 'Invitation check' })).toBeVisible()
    for (const width of [1440,768,390]) await check('/onboarding/invitation', theme, width)
    await page.locator('button[aria-pressed]').first().click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await expect(page).toHaveURL(/onboarding\/role/)
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await expect(page).toHaveURL(/onboarding\/organisation/)
    for (const width of [1440,768,390]) await check('/onboarding/organisation', theme, width)
    await page.goto(origin + '/forgot-password')
    for (const width of [1440,768,390]) await check('/forgot-password', theme, width)
  }
  await writeFile(`${dir}/results.json`, JSON.stringify({ results, errors }, null, 2))
  console.log(JSON.stringify({ checks: results.length, violations: results.filter((row) => row.violations.length), browserErrors: errors }))
  expect(errors).toEqual([])
  expect(results.filter((row) => row.violations.length)).toEqual([])
} finally { await browser.close() }
