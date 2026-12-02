# sidebar-pin-workspaces

Pins the top of the Web client's left sidebar and lets only the Workspaces list
scroll, with a horizontal divider between the "More" item and the Workspaces
section header.

## What it does

1. Adds a horizontal divider above the "Workspaces" section header, using the
   sidebar's own border token (`--dsw-alias-border-l3`).
2. Fixes the sidebar layout so everything above the divider (the logo/version,
   New Session, Plugins, Automation tasks, Notes, and More) stays pinned and
   never scrolls. Only the Workspaces tree (workspaces, folders, sessions) below
   the "Workspaces" header row scrolls, and the header row with its search /
   filter / new-workspace icons stays pinned directly below the divider.

## How it works

A pure-stylesheet decoration. The browser half injects one `<style>` element on
activate and removes it on unload. Selectors anchor on the stable `data-*` seams
the sidebar shell and the workspace browser already render:

- `[data-sidebar-scrollport]` — the sidebar's own scroll viewport (expanded
  width). Every rule is scoped under it, so the collapsed rail keeps its layout.
- `[data-sidebar-workspace-header]` — the Workspaces header row.
- `[data-sidebar-list-area]` — the Workspaces list scroller.

No user-visible text is added, so no locale dictionaries are required.

## Known limitations

- The change is resolved at style-injection time against those DOM seams; if the
  sidebar's structure or data seams change in the host, the overrides may stop
  matching. Re-check the three `data-sidebar-*` seams on upgrade.
- Visual verification (many expanded workspaces, short window height, collapsed
  rail) was not run in an installed session here; do so before relying on it.
