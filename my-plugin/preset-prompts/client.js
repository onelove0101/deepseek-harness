/**
 * Preset prompts — browser half.
 *
 * Two surfaces share one `localStorage` source of presets:
 *
 * 1. A composer control in `conversation.input.left` (immediately to the left
 *    of the model selector): a picker that lists saved prompts sorted by most
 *    used. Picking one inserts its text at the caret through the session
 *    `inputActions` face and bumps a usage counter. The trigger shows the name
 *    of the last-selected preset, and its "Manage presets" action opens a
 *    right-Sidebar tab.
 * 2. A right-Sidebar tab (`sidebar.right.pane.tab`, keyed by this package)
 *    that hosts the full manage UI: an inline add/edit form and a delete/use
 *    list, persisted to the same source.
 *
 * Factory components never touch `ctx`; they receive data and callbacks
 * through the derived props share: `useInput` (composer InputState), the
 * provided `inputActions` face, the locale `t` seat, and the plugin-injected
 * `openManage` callback that opens the manage tab.
 */
window.__ModuleLoader__.load({
  id: '@local/preset-prompts',
  factory(require) {
    const React = require('react');
    const { useState, useRef, useEffect } = React;
    const { createPortal } = require('react-dom');
    const h = React.createElement;

    const NS = 'presetPrompts';
    const STORAGE_KEY = 'dsh.presetPrompts.v1';
    const TAB_ID = '@local/preset-prompts/manage';
    const TAB_KIND = 'presetPromptsManager';

    const dicts = {
      en: {
        picker: 'Preset',
        menuTitle: 'Preset prompts',
        noPresets: 'No presets yet',
        manage: 'Manage presets',
        manageTitle: 'Manage presets',
        addTitle: 'New preset',
        editTitle: 'Edit preset',
        name: 'Name',
        namePlaceholder: 'What is this prompt for?',
        prompt: 'Prompt',
        promptPlaceholder: 'The prompt text to insert',
        save: 'Save',
        cancel: 'Cancel',
        edit: 'Edit',
        remove: 'Delete',
        deleteConfirm: 'Delete this preset?',
        uses: 'used {n} times',
        emptyName: 'Enter a name',
        emptyPrompt: 'Enter the prompt text',
      },
      zh: {
        picker: '预设',
        menuTitle: '预设 Prompt',
        noPresets: '还没有预设',
        manage: '管理预设',
        manageTitle: '管理预设',
        addTitle: '新建预设',
        editTitle: '编辑预设',
        name: '名称',
        namePlaceholder: '这个 prompt 的用途',
        prompt: 'Prompt',
        promptPlaceholder: '要插入的 prompt 文本',
        save: '保存',
        cancel: '取消',
        edit: '编辑',
        remove: '删除',
        deleteConfirm: '确定删除该预设？',
        uses: '已用 {n} 次',
        emptyName: '请输入名称',
        emptyPrompt: '请输入 prompt 文本',
      },
    };

    function loadPresets() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        if (!Array.isArray(data)) return [];
        return data.map((p) => ({
          id: String(p && p.id !== undefined ? p.id : ''),
          name: String((p && p.name) || ''),
          text: String((p && p.text) || ''),
          uses: Number((p && p.uses) || 0),
        })).filter((p) => p.name !== '');
      } catch (e) {
        return [];
      }
    }

    function savePresets(list) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch (e) {
        // localStorage can be unavailable (private mode / quota); presets then
        // stay in memory for the session.
      }
    }

    function loadSelected() {
      try {
        return String(window.localStorage.getItem(STORAGE_KEY + '.selected') || '');
      } catch (e) {
        return '';
      }
    }

    function saveSelected(id) {
      try {
        if (id) window.localStorage.setItem(STORAGE_KEY + '.selected', id);
        else window.localStorage.removeItem(STORAGE_KEY + '.selected');
      } catch (e) {
        // localStorage can be unavailable; selection then lasts the session.
      }
    }

    function makeId() {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
      return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function sortPresets(list) {
      return [...list].sort((a, b) => (b.uses - a.uses) || a.name.localeCompare(b.name));
    }

    /** Collapse whitespace and truncate a prompt to a short single-line preview. */
    function snippet(text, max) {
      const s = String(text || '').replace(/\s+/g, ' ').trim();
      if (s.length <= max) return s;
      return s.slice(0, max).trimEnd() + '…';
    }

    // ---- shared little glyphs (currentColor so they follow the nearby ink) ----
    const Chevron = h('svg', {
      width: 12, height: 12, viewBox: '0 0 12 12', 'aria-hidden': true, style: { flex: 'none' },
    }, h('path', {
      d: 'M3 4.5L6 7.5L9 4.5', stroke: 'currentColor', strokeWidth: 1.5,
      strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none',
    }));
    const SlashIcon = h('svg', {
      width: 14, height: 14, viewBox: '0 0 16 16', 'aria-hidden': true, style: { flex: 'none' },
    }, h('path', {
      d: 'M10.5 1.8L5.5 14.2', stroke: 'currentColor', strokeWidth: 1.8,
      strokeLinecap: 'round', fill: 'none',
    }));
    const PlusIcon = h('svg', {
      width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, style: { flex: 'none' },
    }, h('path', {
      d: 'M8 3v10M3 8h10', stroke: 'currentColor', strokeWidth: 1.5,
      strokeLinecap: 'round', fill: 'none',
    }));
    const TrashIcon = h('svg', {
      width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, style: { flex: 'none' },
    }, h('path', {
      d: 'M3 4.5h10M6.5 4V3h3v1.5M4.8 4.5l.5 8.2h5.4l.5-8.2', stroke: 'currentColor',
      strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none',
    }));
    const PencilIcon = h('svg', {
      width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, style: { flex: 'none' },
    }, h('path', {
      d: 'M11.6 2.6l1.8 1.8L6.2 11.6l-2.6.8.8-2.6z', stroke: 'currentColor',
      strokeWidth: 1.3, strokeLinejoin: 'round', fill: 'none',
    }));

    // ---- style block (one per rendered entry; unmount removes it) ----
    const css = `
.pp-wrap{position:relative;min-width:0}
.pp-trigger{display:inline-flex;align-items:center;gap:6px;max-width:180px;height:28px;padding:0 8px;border:none;border-radius:var(--dsw-radius-sm);outline:none;background:transparent;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;font-weight:500;white-space:nowrap;cursor:pointer}
.pp-trigger:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pp-trigger .pp-trig-label{overflow:hidden;text-overflow:ellipsis}
.pp-menu{position:fixed;z-index:1000;min-width:260px;max-width:min(360px,90vw);max-height:min(420px,60vh);display:flex;flex-direction:column;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-specific-menu);box-shadow:var(--dsw-elevation-panel);overflow:hidden}
.pp-menu-head{padding:8px 10px;font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.pp-list{overflow:auto;padding:4px}
.pp-row{display:flex;align-items:flex-start;gap:8px;width:100%;box-sizing:border-box;border:none;background:none;text-align:left;padding:7px 8px;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-primary);font-size:13px;line-height:18px;cursor:pointer}
.pp-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pp-row-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pp-row-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp-row-text{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp-row-uses{flex:none;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);padding-top:2px}
.pp-menu-foot{border-top:1px solid var(--dsw-alias-border-l2);padding:4px}
.pp-menu-action{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;border:none;background:none;text-align:left;padding:7px 8px;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-primary);font-size:13px;line-height:18px;cursor:pointer}
.pp-menu-action:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pp-menu-empty{padding:12px 10px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:18px}

.ppm-root{display:flex;flex-direction:column;gap:14px;width:100%;box-sizing:border-box;padding:14px;height:100%;overflow:auto}
.ppm-title{font-size:14px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary)}
.ppm-form{display:flex;flex-direction:column;gap:10px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);padding:12px;background:var(--dsw-specific-input-major)}
.ppm-form-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ppm-form-cancel{display:inline-flex;align-items:center;border:none;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:16px;cursor:pointer;padding:0}
.ppm-form-cancel:hover{color:var(--dsw-alias-label-primary)}
.pp-field{display:flex;flex-direction:column;gap:6px}
.pp-field-label{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.pp-input,.pp-input:focus{box-sizing:border-box;width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;padding:7px 10px;outline:none}
.pp-input:focus{border-color:var(--dsw-alias-button-info-fill)}
.pp-textarea{resize:vertical;min-height:96px}
.pp-field-error{font-size:12px;line-height:16px;color:var(--dsw-alias-state-error-primary)}
.ppm-actions{display:flex;justify-content:flex-end;gap:8px}
.pp-btn{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:none;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;padding:6px 14px;cursor:pointer}
.pp-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pp-btn-primary{border:none;background:var(--dsw-alias-button-info-fill);color:var(--dsw-alias-label-on-color)}
.pp-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-info-hover)}
.pp-btn-primary:disabled{opacity:.5;cursor:default}
.ppm-list{display:flex;flex-direction:column;gap:6px}
.ppm-item{display:flex;align-items:center;gap:8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);padding:8px 10px}
.ppm-item-main{flex:1;min-width:0}
.ppm-item-name{font-size:13px;line-height:18px;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ppm-item-text{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ppm-item-uses{flex:none;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.pp-icon-btn{display:grid;place-items:center;width:28px;height:28px;flex:none;border:none;border-radius:var(--dsw-radius-sm);background:none;color:var(--dsw-alias-label-secondary);cursor:pointer}
.pp-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.pp-icon-btn-danger:hover{color:var(--dsw-alias-state-error-primary)}
.ppm-empty{padding:12px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:18px}
`;

    function useGlobalKey(onEscape) {
      useEffect(() => {
        if (!onEscape) return;
        const fn = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onEscape(); } };
        window.addEventListener('keydown', fn, true);
        return () => window.removeEventListener('keydown', fn, true);
      }, [onEscape]);
    }

    /**
     * Composer trigger + picker menu. Selecting a preset inserts its text at
     * the caret and bumps its usage counter. "Manage presets" opens the
     * right-Sidebar tab supplied by the injected `openManage` callback.
     */
    function PresetPrompt(props) {
      const { inputActions, useInput, t, openManage } = props;
      const input = useInput((s) => s);
      const [presets, setPresets] = useState(loadPresets);
      const [selectedId, setSelectedId] = useState(loadSelected);
      const [open, setOpen] = useState(false);
      const triggerRef = useRef(null);
      const menuPos = useRef({ bottom: 0, left: 0 });

      const sorted = sortPresets(presets);

      function commit(next) {
        setPresets(next);
        savePresets(next);
      }

      function openMenu() {
        // Re-read the shared source so edits made in the Sidebar tab show here.
        setPresets(loadPresets());
        if (triggerRef.current) {
          const r = triggerRef.current.getBoundingClientRect();
          // Dock the menu so its bottom edge sits just above the trigger.
          menuPos.current = { bottom: window.innerHeight - r.top + 8, left: r.left };
        }
        setOpen(true);
      }

      function applyPreset(p) {
        if (inputActions) {
          const span = inputActions.captureInsertion();
          const ok = inputActions.insertText(p.text, span);
          if (ok) {
            commit(presets.map((x) => (x.id === p.id ? { ...x, uses: x.uses + 1 } : x)));
            setSelectedId(p.id);
            saveSelected(p.id);
          }
        }
        setOpen(false);
      }

      useGlobalKey(open ? () => setOpen(false) : null);

      const selectedExists = !!selectedId && presets.some((x) => x.id === selectedId);
      const selected = selectedExists ? sorted.find((x) => x.id === selectedId) : undefined;
      const triggerLabel = selected ? snippet(selected.text, 24) : t('picker');
      const triggerTitle = selected ? (selected.name + ' — ' + selected.text) : triggerLabel;

      const trigger = h('button', {
        type: 'button', ref: triggerRef, className: 'pp-trigger',
        'aria-haspopup': 'menu', 'aria-expanded': open,
        title: triggerTitle,
        onClick: () => (open ? setOpen(false) : openMenu()),
      }, SlashIcon, h('span', { className: 'pp-trig-label' }, triggerLabel), Chevron);

      const menu = !open ? null : createPortal(h('div', {
        className: 'pp-menu',
        style: {
          bottom: menuPos.current.bottom,
          left: menuPos.current.left,
          maxHeight: Math.min(420, window.innerHeight - menuPos.current.bottom - 8),
        },
      },
      h('div', { className: 'pp-menu-head' }, t('menuTitle')),
      sorted.length === 0
        ? h('div', { className: 'pp-menu-empty' }, t('noPresets'))
        : h('div', { className: 'pp-list', role: 'listbox' }, sorted.map((p) =>
          h('button', { key: p.id, type: 'button', className: 'pp-row', role: 'option', onClick: () => applyPreset(p) },
            h('span', { className: 'pp-row-main' },
              h('span', { className: 'pp-row-name' }, p.name),
              h('span', { className: 'pp-row-text' }, snippet(p.text, 64))),
            h('span', { className: 'pp-row-uses' }, p.uses > 0 ? t('uses', { n: p.uses }) : ''),
          ))),
      h('div', { className: 'pp-menu-foot' },
        h('button', { type: 'button', className: 'pp-menu-action', onClick: () => { setOpen(false); if (openManage) openManage(); } },
          h('span', { className: 'pp-row-name' }, t('manage'))),
      )), document.body);

      return h('div', { className: 'pp-wrap' },
        h('style', null, css),
        trigger,
        menu,
      );
    }

    /**
     * Right-Sidebar tab body: the manage UI. An inline add/edit form plus the
     * preset list (sorted by most used) with edit and delete per row.
     */
    function ManagePanel(props) {
      const { t } = props;
      const [presets, setPresets] = useState(loadPresets);
      const [editing, setEditing] = useState(null); // null | { id?, name, text }
      const [draftName, setDraftName] = useState('');
      const [draftText, setDraftText] = useState('');
      const [error, setError] = useState(null);

      const sorted = sortPresets(presets);

      function commit(next) {
        setPresets(next);
        savePresets(next);
      }

      function resetForm() {
        setEditing(null);
        setDraftName('');
        setDraftText('');
        setError(null);
      }

      function beginAdd() {
        setEditing({ id: undefined, name: '', text: '' });
        setDraftName('');
        setDraftText('');
        setError(null);
      }

      function beginEdit(p) {
        setEditing({ id: p.id, name: p.name, text: p.text });
        setDraftName(p.name);
        setDraftText(p.text);
        setError(null);
      }

      function submit() {
        const name = draftName.trim();
        const text = draftText;
        if (name === '' || text.trim() === '') {
          setError(name === '' ? t('emptyName') : t('emptyPrompt'));
          return;
        }
        if (editing && editing.id !== undefined) {
          commit(presets.map((x) => (x.id === editing.id ? { ...x, name, text } : x)));
        } else {
          commit([...presets, { id: makeId(), name, text, uses: 0 }]);
        }
        resetForm();
      }

      function removePreset(id) {
        if (window.confirm(t('deleteConfirm'))) {
          commit(presets.filter((x) => x.id !== id));
          if (editing && editing.id === id) resetForm();
        }
      }

      const form = h('div', { className: 'ppm-form', role: 'form' },
        h('div', { className: 'ppm-form-head' },
          h('div', { className: 'pp-field-label' }, editing && editing.id !== undefined ? t('editTitle') : t('addTitle')),
          (editing && editing.id !== undefined)
            ? h('button', { type: 'button', className: 'ppm-form-cancel', onClick: resetForm }, t('cancel'))
            : null),
        h('label', { className: 'pp-field' },
          h('span', { className: 'pp-field-label' }, t('name')),
          h('input', {
            className: 'pp-input', value: draftName, placeholder: t('namePlaceholder'),
            onChange: (e) => { setDraftName(e.target.value); setError(null); },
          })),
        h('label', { className: 'pp-field' },
          h('span', { className: 'pp-field-label' }, t('prompt')),
          h('textarea', {
            className: 'pp-input pp-textarea', value: draftText, placeholder: t('promptPlaceholder'),
            onChange: (e) => { setDraftText(e.target.value); setError(null); },
          })),
        error ? h('div', { className: 'pp-field-error' }, error) : null,
        h('div', { className: 'ppm-actions' },
          h('button', {
            type: 'button', className: 'pp-btn pp-btn-primary',
            disabled: draftName.trim() === '' || draftText.trim() === '',
            onClick: submit,
          }, t('save'))),
      );

      const list = h('div', { className: 'ppm-list' }, sorted.map((p) =>
        h('div', { key: p.id, className: 'ppm-item' },
          h('div', { className: 'ppm-item-main' },
            h('div', { className: 'ppm-item-name' }, p.name),
            h('div', { className: 'ppm-item-text' }, p.text)),
          h('div', { className: 'ppm-item-uses' }, p.uses > 0 ? t('uses', { n: p.uses }) : ''),
          h('button', { type: 'button', className: 'pp-icon-btn', 'aria-label': t('edit'), title: t('edit'), onClick: () => beginEdit(p) }, PencilIcon),
          h('button', { type: 'button', className: 'pp-icon-btn pp-icon-btn-danger', 'aria-label': t('remove'), title: t('remove'), onClick: () => removePreset(p.id) }, TrashIcon),
        )));

      return h('div', { className: 'ppm-root' },
        h('style', null, css),
        h('div', { className: 'ppm-title' }, t('manageTitle')),
        form,
        h('div', { className: 'ppm-actions' },
          h('button', { type: 'button', className: 'pp-btn pp-btn-primary', onClick: beginAdd }, PlusIcon, ' ', t('addTitle'))),
        sorted.length === 0
          ? h('div', { className: 'ppm-empty' }, t('noPresets'))
          : list,
      );
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, dicts), 'preset-prompts: dictionaries');
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          title: () => t('manageTitle'),
        }), 'preset-prompts: manage tab type');
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
          locale: NS,
        }, ManagePanel));
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'preset-prompts',
          order: 200,
          locale: NS,
          inject: () => ({
            openManage: () => {
              if (ctx.sidebarRight) ctx.sidebarRight.openTab(TAB_KIND);
            },
          }),
        }, PresetPrompt));
      },
    };
  },
});
