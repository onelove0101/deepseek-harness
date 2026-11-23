// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { resolveSlotLabel } from '@deepseek-ai/dsh-client-ui-slots'
import { makeTranslate } from '@deepseek-ai/dsh-client-test-runtime'
import type { PropsRenderSlots } from '@deepseek-ai/dsh-client-ui-slots'
import { NotesPanel } from '../src/client/NotesPanel.tsx'
import { de, en, es, fr, ja, pt, ru, zh } from '../src/client/locales.ts'
import { apply, inject } from '../src/client/index.ts'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('NotesPanel', () => {
  it('switches locale without losing the draft or stored user content', () => {
    const view = render(<NotesPanel t={makeTranslate(en)} />)
    expect(screen.getByRole('heading', { name: 'Sticky note wall' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '＋ New' }))
    expect(screen.getByRole('heading', { name: 'New sticky note' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Lemon yellow' }).title).toBe('Lemon yellow')
    fireEvent.change(screen.getByPlaceholderText('Title'), { target: { value: 'User title' } })
    fireEvent.change(screen.getByPlaceholderText('Write something…'), { target: { value: 'User content' } })

    view.rerender(<NotesPanel t={makeTranslate(zh)} />)
    expect(screen.getByRole('heading', { name: '新建便签' })).toBeTruthy()
    expect(screen.getByPlaceholderText('标题')).toHaveProperty('value', 'User title')
    expect(screen.getByRole('button', { name: '柠檬黄' }).title).toBe('柠檬黄')
    fireEvent.keyDown(screen.getByPlaceholderText('写点什么…'), { key: 'Enter', ctrlKey: true })
    expect(screen.getByText('User title')).toBeTruthy()
    expect(screen.getByText('User content')).toBeTruthy()
    expect(screen.getByText('1 条')).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('搜索…'), { target: { value: 'missing' } })
    expect(screen.getByText('0 条匹配')).toBeTruthy()
    expect(screen.getByText('没有匹配的内容')).toBeTruthy()
    fireEvent.change(screen.getByPlaceholderText('搜索…'), { target: { value: '' } })
    fireEvent.click(screen.getByText('User title'))
    expect(screen.getByRole('heading', { name: '编辑便签' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '取消' }))
    fireEvent.click(screen.getByRole('button', { name: '删除' }))
    expect(screen.getByText('User title')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确认删除' }))
    expect(screen.queryByText('User title')).toBeNull()
    expect(JSON.parse(window.localStorage.getItem('dsh.notes.v1') ?? 'null')).toEqual([])
  })

  it('registers a live sidebar label and panel locale seat, and disposes them with the plugin', async () => {
    const ctx = new Context()
    try {
      await ctx.plugin(SlotRegistry).await()
      const locale = new LocaleRuntime(ctx)
      ctx.provide('locale', locale)
      const slots = ctx.get('slots') as SlotRegistry
      slots.register({ name: 'root', children: {
        main: { kind: 'keyed', scope: 'root' },
        'sidebar.panellist': { kind: 'list', scope: 'root' },
      } }, ({ renderSlot }: PropsRenderSlots<'main' | 'sidebar.panellist'>) => <>{renderSlot('main', {})}{renderSlot('sidebar.panellist', { size: 20, active: false })}</>)
      const fiber = ctx.plugin({ inject: [...inject], apply })
      await fiber.await()
      const panel = slots.entries('main')[0]
      const entry = slots.entries('sidebar.panellist')[0]
      expect(panel?.locale).toBe('notes')
      expect(entry).toBeDefined()
      locale.setLocale('en')
      expect(resolveSlotLabel(entry?.options.label)).toBe('Notes')
      locale.setLocale('zh')
      expect(resolveSlotLabel(entry?.options.label)).toBe('笔记')
      await fiber.dispose()
      expect(slots.entries('main')).toEqual([])
      expect(slots.entries('sidebar.panellist')).toEqual([])
    } finally {
      await ctx.fiber.dispose()
    }
  })

  it('supplies complete interpolation templates for every supported dictionary', () => {
    const keys = Object.keys(en).sort()
    for (const dictionary of [zh, en, ja, es, fr, de, ru, pt]) {
      expect(Object.keys(dictionary).sort()).toEqual(keys)
      const translate = makeTranslate(dictionary)
      expect(translate('count.all', { count: 2 })).toContain('2')
      expect(translate('count.matching', { count: 3 })).toContain('3')
    }
  })
})
