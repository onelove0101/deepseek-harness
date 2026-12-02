window.__ModuleLoader__.load({
  id: '@local/sidebar-pin-workspaces',
  factory() {
    const STYLE_ID = 'dsh-sidebar-pin-workspaces'

    // The selectors anchor on the stable data-* seams the sidebar shell and the
    // workspace browser expose (ui-sidebar SidebarRoot, ui-workspace
    // WorkspaceBrowser), so they survive the hashed CSS-module class names.
    // Everything is scoped under [data-sidebar-scrollport], which exists only in
    // the expanded (wide) state, so the collapsed rail keeps its own layout.
    const CSS = `
/* 1. The shell's own scroller becomes a pinned-top column: it no longer scrolls
      the Plugins…More navigation away. The grid spacers are inert in flex. */
/* The attribute is doubled so these rules outrank the shell's own
   \`.scrollArea\` grid rules whatever order the stylesheets load in. */
[data-sidebar-scrollport][data-sidebar-scrollport] {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
[data-sidebar-scrollport][data-sidebar-scrollport]::before,
[data-sidebar-scrollport][data-sidebar-scrollport]::after {
  content: none;
}
/* 2. The workspace region fills the height below the pinned navigation. */
[data-sidebar-scrollport] > :last-child {
  flex: 1 1 0;
  min-height: 0;
}
/* 3. The workspace browser root fills that region so its list can scroll.
      The region is regionArea > the sidebar.workspaces slot outlet (display:
      contents) > the browser root; the :has seat selects that root, which is
      the element whose own child is the Workspaces header. */
[data-sidebar-scrollport] > :last-child > [data-slot='sidebar.workspaces'] > :has(> [data-sidebar-workspace-header]) {
  flex: 1 1 0;
  min-height: 0;
  max-height: none;
}
/* 4. Horizontal divider between the More row and the Workspaces header, using
      the sidebar's own border token (the same token the AppFrame uses for the
      sidebar separator). */
[data-sidebar-scrollport] [data-sidebar-workspace-header] {
  flex: none;
  margin-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l3);
}
/* 5. Only the workspace tree scrolls; the header row above it stays pinned. */
[data-sidebar-scrollport] [data-sidebar-list-area] {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}
`

    return {
      apply(ctx) {
        // Install the stylesheet for the plugin's lifetime and remove it on
        // dispose so an unload never leaves the override behind.
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = STYLE_ID
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'sidebar-pin-workspaces: stylesheet')
      },
    }
  },
})
