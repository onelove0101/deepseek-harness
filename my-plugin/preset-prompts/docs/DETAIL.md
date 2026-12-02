# Preset prompts

A small DeepSeek Harness UI plugin that adds a **preset prompt** selector to
the composer — a compact control immediately to the left of the model picker
(`conversation.input.left`).

## Features

- **Pick a preset** to insert its text at the caret in the composer draft
  (via the session-scoped `inputActions` face). The trigger shows the name of
  the currently selected preset, and the dropdown opens **upward**.
- **Manage in the right Sidebar**: the "Manage presets" action opens a
  right-Sidebar tab (`sidebar.right.pane.tab`) hosting an inline add/edit
  form plus a delete/use list — full CRUD with no modal dialogs.
- **Sorted by most used**: presets render in descending order of use count;
  a small badge shows how many times each was used.

## Storage

Presets persist in the browser via `localStorage` (`dsh.presetPrompts.v1`,
selection in `dsh.presetPrompts.v1.selected`). They are per-browser, not
synced across devices.

## Install

In **Plugins** → **Add plugin**, point at this directory
(`my-plugin/preset-prompts`). The plugin's Client half registers into the
composer bar, so a new session must be open to see the control.

## Notes

- The selector only renders while a Session is active (the composer tool row
  is hidden otherwise).
- Copy is routed through the `presetPrompts` locale namespace (en/zh).
