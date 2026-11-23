/**
 * The notes / sticky-notes panel opened by the sidebar entry. Opens on a
 * sticky-note wall (masonry of paper cards); notes persist to the browser's
 * localStorage so entries survive reloads and process restarts.
 */

import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { NotesKey } from './locales.ts'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import styles from './NotesPanel.module.css'
// Paper artwork (sheets, tape, swatches) owns its theme-constant palette;
// import order keeps its rules after the chrome sheet in the cascade.
import paperStyles from './NotesPaper.module.css'

type Kind = 'note' | 'sticky'

/** One stored note or sticky note. */
interface Note {
  id: string
  kind: Kind
  title: string
  content: string
  color: string
  createdAt: string
  updatedAt: string
}

/** Editor draft: `id` is null while creating. */
interface Draft {
  id: string | null
  fields: { title: string; kind: Kind; color: string; content: string }
}

type Filter = 'all' | Kind

const KEY = 'dsh.notes.v1'
const PAPER_COLORS: ReadonlyArray<{ value: string; label: NotesKey }> = [
  { value: '#fde68a', label: 'color.yellow' },
  { value: '#fbcfe8', label: 'color.pink' },
  { value: '#bfdbfe', label: 'color.blue' },
  { value: '#bbf7d0', label: 'color.green' },
  { value: '#ddd6fe', label: 'color.purple' },
  { value: '#fed7aa', label: 'color.orange' },
]
const DEFAULT_COLOR = '#fde68a'
const KIND_LABEL: Record<Kind, NotesKey> = { note: 'kind.note', sticky: 'kind.sticky' }
const FILTERS: ReadonlyArray<readonly [Filter, NotesKey]> = [['sticky', 'kind.sticky'], ['note', 'kind.note'], ['all', 'filter.all']]

function load(): Note[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Note[]) : []
  } catch {
    return []
  }
}

function save(list: Note[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list))
  } catch (_error) {
    // Storage may be unavailable (private mode / quota); notes then live for this page only.
  }
}

function fmtTime(iso: string): string {
  const d = new Date(iso)
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Stable tilt in [-1.6deg, 1.6deg] so a card keeps its angle across renders. */
function tiltOf(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) % 997
  }
  return ((h % 33) - 16) / 10
}

const emptyFields = (kind: Kind): Draft['fields'] => ({ title: '', kind, color: DEFAULT_COLOR, content: '' })

/**
 * The notes panel body; ignores the main-slot standard props and drives all
 * of its own state locally.
 */
export function NotesPanel({ t }: PropsLocale<'notes'>): ReactNode {
  const [notes, setNotes] = useState<Note[]>(load)
  const [filter, setFilter] = useState<Filter>('sticky')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const commit = (next: Note[]): void => {
    setNotes(next)
    save(next)
  }

  const counts = useMemo(() => ({
    all: notes.length,
    note: notes.filter(n => n.kind === 'note').length,
    sticky: notes.filter(n => n.kind === 'sticky').length,
  }), [notes])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notes
      .filter(n => filter === 'all' || n.kind === filter)
      .filter(n => !q || `${n.title}\n${n.content}`.toLowerCase().includes(q))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [notes, filter, query])

  const beginNew = (): void => {
    setDraft({ id: null, fields: emptyFields(filter === 'note' ? 'note' : 'sticky') })
  }
  const beginEdit = (n: Note): void => {
    setDraft({ id: n.id, fields: { title: n.title, kind: n.kind, color: n.color, content: n.content } })
  }
  const closeEditor = (): void => { setDraft(null) }

  const setFields = (patch: Partial<Draft['fields']>): void => {
    if (draft) {
      setDraft({ ...draft, fields: { ...draft.fields, ...patch } })
    }
  }

  const handleSave = (): void => {
    if (!draft) {
      return
    }
    const f = draft.fields
    if (!f.title.trim() && !f.content.trim()) {
      closeEditor()
      return
    }
    const stamp = new Date().toISOString()
    if (draft.id === null) {
      const fresh: Note = {
        ...f,
        title: f.title.trim(),
        id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        createdAt: stamp,
        updatedAt: stamp,
      }
      commit([fresh, ...notes])
    } else {
      commit(notes.map(n => (n.id === draft.id ? { ...n, ...f, title: f.title.trim(), updatedAt: stamp } : n)))
    }
    closeEditor()
  }

  const handleDelete = (id: string): void => {
    if (confirmId !== id) {
      setConfirmId(id)
      return
    }
    setConfirmId(null)
    commit(notes.filter(n => n.id !== id))
  }

  if (draft) {
    const f = draft.fields
    const paper = f.kind === 'sticky' ? f.color : undefined
    return (
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.heading}>{t(draft.id === null ? (f.kind === 'note' ? 'heading.new.note' : 'heading.new.sticky') : (f.kind === 'note' ? 'heading.edit.note' : 'heading.edit.sticky'))}</h2>
          <button type="button" className={styles.ghostBtn} onClick={closeEditor}>{t('action.back')}</button>
        </div>
        <div
          className={`${styles.editor} ${paper ? paperStyles.editorPaper : ''}`}
          style={paper ? ({ '--paper': paper } as CSSProperties) : undefined}
        >
          <div className={styles.editorTop}>
            <div className={styles.segment} role="tablist">
              {(['sticky', 'note'] as const).map(k => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={f.kind === k}
                  className={`${styles.segBtn} ${f.kind === k ? styles.segOn : ''}`}
                  onClick={() => { setFields({ kind: k }) }}
                >
                  {t(KIND_LABEL[k])}
                </button>
              ))}
            </div>
            {f.kind === 'sticky' && (
              <div className={styles.swatches}>
                {PAPER_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    aria-label={t(c.label)}
                    title={t(c.label)}
                    className={`${paperStyles.swatch} ${f.color === c.value ? styles.swatchOn : ''}`}
                    style={{ background: c.value }}
                    onClick={() => { setFields({ color: c.value }) }}
                  />
                ))}
              </div>
            )}
          </div>
          <input
            className={styles.titleInput}
            type="text"
            placeholder={t('field.title')}
            autoFocus
            value={f.title}
            onChange={(e) => { setFields({ title: e.target.value }) }}
          />
          <textarea
            className={styles.bodyInput}
            placeholder={t('field.content')}
            value={f.content}
            onChange={(e) => { setFields({ content: e.target.value }) }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                handleSave()
              }
            }}
          />
          <div className={styles.editorFoot}>
            <span className={styles.hint}>{t('hint.save')}</span>
            <div className={styles.editorBtns}>
              <button type="button" className={styles.ghostBtn} onClick={closeEditor}>{t('action.cancel')}</button>
              <button type="button" className={styles.primaryBtn} onClick={handleSave}>{t('action.save')}</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>{t(filter === 'note' ? 'kind.note' : filter === 'all' ? 'filter.all' : 'heading.sticky')}</h2>
          <p className={styles.sub}>{t(query.trim() ? 'count.matching' : 'count.all', { count: visible.length })}</p>
        </div>
        <div className={styles.tools}>
          <input
            className={styles.search}
            type="search"
            placeholder={t('field.search')}
            value={query}
            onChange={(e) => { setQuery(e.target.value) }}
          />
          <button type="button" className={styles.primaryBtn} onClick={beginNew}>{t('action.new')}</button>
        </div>
      </div>
      <div className={styles.segment} role="tablist">
        {FILTERS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={filter === k}
            className={`${styles.segBtn} ${filter === k ? styles.segOn : ''}`}
            onClick={() => { setFilter(k) }}
          >
            {t(label)}<span className={styles.count}>{counts[k]}</span>
          </button>
        ))}
      </div>
      <div className={styles.wall}>
        <button type="button" className={styles.addCard} onClick={beginNew}>
          <span className={styles.plus}>＋</span>
          <span>{t(filter === 'note' ? 'heading.new.note' : 'heading.new.sticky')}</span>
        </button>
        {visible.map((n) => {
          const sticky = n.kind === 'sticky'
          const style = {
            '--paper': sticky ? n.color : undefined,
            '--tilt': sticky ? `${tiltOf(n.id)}deg` : '0deg',
          } as CSSProperties
          return (
            <article
              key={n.id}
              className={`${styles.card} ${sticky ? paperStyles.sticky : styles.plain}`}
              style={style}
              onClick={() => { beginEdit(n) }}
              onMouseLeave={() => { if (confirmId === n.id) { setConfirmId(null) } }}
            >
              {sticky && <span className={paperStyles.tape} aria-hidden="true" />}
              <button
                type="button"
                className={`${styles.del} ${confirmId === n.id ? styles.delConfirm : ''}`}
                aria-label={t(confirmId === n.id ? 'action.confirmDelete' : 'action.delete')}
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(n.id)
                }}
              >
                {confirmId === n.id ? t('action.confirmDelete') : '✕'}
              </button>
              {filter === 'all' && <span className={styles.kindTag}>{t(KIND_LABEL[n.kind])}</span>}
              <h3 className={styles.cardTitle}>{n.title || t('untitled')}</h3>
              {n.content && <p className={styles.cardText}>{n.content}</p>}
              <time className={styles.time}>{fmtTime(n.updatedAt)}</time>
            </article>
          )
        })}
      </div>
      {visible.length === 0 && (
        <div className={styles.empty}>{t(query.trim() ? 'empty.search' : 'empty.wall')}</div>
      )}
    </div>
  )
}
