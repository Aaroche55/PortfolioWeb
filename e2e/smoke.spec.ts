import { expect, test, type Page } from '@playwright/test'

/** Routes to open, with the title and the content region each one should show. */
const ROUTES = [
  { path: '/', title: /Aaron Roche/, region: 'Welcome' },
  { path: '/about', title: /^About/, region: 'about.md preview' },
  {
    path: '/projects/portfolio',
    title: /^This Portfolio/,
    region: 'projects/portfolio.md preview',
  },
  { path: '/experience/dell', title: /Dell Technologies/, region: 'experience/dell.md preview' },
  { path: '/skills', title: /^Skills/, region: 'package.json preview' },
  { path: '/education', title: /^Education/, region: 'education.json preview' },
  { path: '/publications', title: /^Publications/, region: 'publications.bib preview' },
  { path: '/contact', title: /^Contact/, region: 'contact.sh preview' },
]

/** Fails the test on any uncaught error or console error while it runs. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

for (const route of ROUTES) {
  test(`opens ${route.path}`, async ({ page }, testInfo) => {
    const errors = collectErrors(page)
    const response = await page.goto(route.path)
    expect(response?.ok()).toBe(true)

    await expect(page).toHaveTitle(route.title)
    await expect(page.getByRole('region', { name: route.region })).toBeVisible()

    // The right layout for the screen size.
    if (testInfo.project.name === 'phone') {
      await expect(page.getByRole('button', { name: 'Open Explorer' })).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Views' })).toBeHidden()
    } else {
      await expect(page.getByRole('navigation', { name: 'Views' })).toBeVisible()
    }

    // Nothing should make the page scroll sideways.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0)

    expect(errors).toEqual([])
  })
}

test('opens a file from Quick Open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'phone', 'Phones open files from the drawer.')
  const errors = collectErrors(page)
  await page.goto('/about')
  await expect(page.getByRole('region', { name: 'about.md preview' })).toBeVisible()

  await page.keyboard.press('ControlOrMeta+KeyP')
  // The palette is loaded on first use, so wait for it before typing.
  const input = page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox')
  await expect(input).toBeFocused()
  await input.fill('dell')
  await expect(page.getByRole('option').first()).toContainText('dell.md')
  await input.press('Enter')

  await expect(page).toHaveURL(/\/experience\/dell$/)
  await expect(page.getByRole('region', { name: 'experience/dell.md preview' })).toBeVisible()
  expect(errors).toEqual([])
})

test('opens a file from the explorer drawer on a phone', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'Only phones have the drawer.')
  const errors = collectErrors(page)
  await page.goto('/about')

  await page.getByRole('button', { name: 'Open Explorer' }).click()
  const drawer = page.getByRole('dialog', { name: 'Explorer' })
  await expect(drawer).toBeVisible()
  await drawer.getByText('README.md', { exact: true }).click()

  await expect(page).toHaveURL(/\/$/)
  // A closed drawer slides off-screen rather than being removed.
  await expect(drawer).not.toBeInViewport()
  expect(errors).toEqual([])
})
