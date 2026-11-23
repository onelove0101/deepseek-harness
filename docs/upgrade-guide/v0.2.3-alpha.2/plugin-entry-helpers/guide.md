---
kind: upgrade-guide
description: "Workspace and Expert plugin entries no longer export internal helper values."
---

# Workspace and Expert plugin entry helpers

English | [中文](guide.zh.md)

## Change

The `@deepseek-ai/dsh-workspace` entry no longer exports the `GroupId` and `FolderId` value factories or the `workspaceGroupRecord` and `workspaceFolderRecord` schemas. Their ID types remain available. The `@deepseek-ai/dsh-expert` entry no longer exports `composeInvocation`, `leadingExpertMention`, `renderedBytes`, `renderInvocation`, `renderLibrary`, `selectLibrary`, or `expertDomainSpec`. These were internal implementation helpers, not supported independent services.

## Migration

1. Replace calls to the Workspace ID factories with `brandString<GroupId>(value)` or `brandString<FolderId>(value)` from `@deepseek-ai/dsh-brand`, importing the ID types from `@deepseek-ai/dsh-workspace/types`.
2. Replace direct schema and Expert helper use with the `ctx.workspaceRegistry` or `ctx.experts` service operations appropriate to the application. The Expert helpers have no public standalone replacement. Existing workspace-domain consumers can use the corresponding schemas on the currently exported `workspaceDomainSpec` while migrating away from direct storage access.
3. Typecheck and run the affected application tests to confirm no removed entry exports remain.
