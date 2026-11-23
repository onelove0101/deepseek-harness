/** Notes locale switching through the assembled Web profile and a replayed Session. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import {
  assertFixtureInventory, captureStableAria, compareOrRefreshGolden, fixtureUserPrompts, launchWebScaffold,
  selectedSessionFixture, watchConsole, webSnapshotMode, type WebScaffold,
} from './scaffold.ts'
import { connectFreshWorkspace, newEnglishPage, openSettings } from './support.ts'

const directory = fileURLToPath(new URL('../../../snapshots/web/notes-locale', import.meta.url))
const fixture = fileURLToPath(new URL('../../../snapshots/web/fresh-round-trip/session.v4.jsonl', import.meta.url))
const picker = fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url))

it.skipIf(webSnapshotMode() === 'record')('localizes Notes while preserving a draft in a replayed Session', async () => {
  const resources: { browser?: Browser; scaffold?: WebScaffold } = {}
  onTestFinished(async () => {
    try { await resources.browser?.close() } finally { await resources.scaffold?.close() }
  })
  const replayFixture = await selectedSessionFixture(fixture, false)
  const prompts = fixtureUserPrompts(await readFile(replayFixture, 'utf8'))
  expect(prompts).toHaveLength(1)
  const scaffold = await launchWebScaffold({ extraOverlayPath: picker, replayFixture, compareReplaySession: 'read-only', paceMs: 5 })
  resources.scaffold = scaffold
  const browser = await chromium.launch()
  resources.browser = browser
  const page = await newEnglishPage(browser)
  await page.setViewportSize({ width: 1440, height: 960 })
  const tripwire = watchConsole(page)
  await page.goto(scaffold.authenticatedUrl, { waitUntil: 'load' })
  await connectFreshWorkspace(page, scaffold.workspaceCwd)
  const settled = scaffold.whenTurnSettled()
  const composer = page.locator('[data-composer-input]').first()
  await composer.fill(prompts[0]!)
  await composer.press('Enter')
  await settled
  await page.getByText('DONE', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Notes', exact: true }).click()
  await page.getByRole('heading', { name: 'Sticky note wall', exact: true }).waitFor()
  const panel = page.locator('[data-slot="main"]').first()
  await compareOrRefreshGolden(join(directory, 'english.expected.md'), await captureStableAria(page, '[data-slot="main"]', scaffold.workspaceCwd), webSnapshotMode())
  await page.getByRole('button', { name: '＋ New', exact: true }).click()
  await page.getByPlaceholder('Title').fill('Draft title')
  await page.getByPlaceholder('Write something…').fill('Draft body')
  await openSettings(page, 'en')
  const settings = page.getByRole('dialog', { name: 'Settings', exact: true })
  await settings.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('menuitem', { name: '中文', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('heading', { name: '新建便签', exact: true }).waitFor()
  expect(await page.getByPlaceholder('标题').inputValue()).toBe('Draft title')
  expect(await page.getByPlaceholder('写点什么…').inputValue()).toBe('Draft body')
  await compareOrRefreshGolden(join(directory, 'chinese-editor.expected.md'), await captureStableAria(page, '[data-slot="main"]', scaffold.workspaceCwd), webSnapshotMode())
  await page.getByRole('button', { name: '保存', exact: true }).click()
  expect(await panel.getByText('Draft title', { exact: true }).count()).toBe(1)
  expect(tripwire.pageErrors).toEqual([])
  await assertFixtureInventory(directory, ['english.expected.md', 'chinese-editor.expected.md'])
})
