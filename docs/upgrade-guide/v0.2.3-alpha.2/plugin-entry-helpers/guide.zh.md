---
kind: upgrade-guide
description: "Workspace 和 Expert 插件入口不再导出内部辅助值。"
---

# Workspace 和 Expert 插件入口辅助值

[English](guide.md) | 中文

## 变更

`@deepseek-ai/dsh-workspace` 入口不再导出 `GroupId` 和 `FolderId` 值工厂，也不再导出 `workspaceGroupRecord` 和 `workspaceFolderRecord` 模式。ID 类型仍可使用。`@deepseek-ai/dsh-expert` 入口不再导出 `composeInvocation`、`leadingExpertMention`、`renderedBytes`、`renderInvocation`、`renderLibrary`、`selectLibrary` 和 `expertDomainSpec`。这些都是内部实现辅助项，不是受支持的独立服务。

## 迁移

1. 将 Workspace ID 工厂调用替换为 `@deepseek-ai/dsh-brand` 的 `brandString<GroupId>(value)` 或 `brandString<FolderId>(value)`，并从 `@deepseek-ai/dsh-workspace/types` 导入 ID 类型。
2. 根据应用需要，改用 `ctx.workspaceRegistry` 或 `ctx.experts` 服务操作，不再直接使用模式和 Expert 辅助项。Expert 辅助项没有公开的独立替代项。现有 Workspace 域消费者在迁移掉直接存储访问期间，可以使用当前导出的 `workspaceDomainSpec` 中对应的模式。
3. 执行类型检查和相关应用测试，确认不再使用已移除的入口导出。
